import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Product, Category, Brand } from '@/models';
import { deleteUnreferencedR2Images } from '@/lib/r2Cleanup';
import { createSlug } from '@/lib/slug';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const categorySlug = searchParams.get('category') || '';
    const stockStatus = searchParams.get('stock') || '';

    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      const query: Record<string, any> = {};
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { nameAr: { $regex: search, $options: 'i' } },
          { nameFr: { $regex: search, $options: 'i' } },
          { nameEn: { $regex: search, $options: 'i' } },
          { slug: { $regex: search, $options: 'i' } },
        ];
      }

      if (categorySlug && categorySlug !== 'all') {
        const catDoc = await Category.findOne({
          $or: [
            { slug: categorySlug },
            ...(mongoose.Types.ObjectId.isValid(categorySlug) ? [{ _id: categorySlug }] : []),
          ],
        }).lean();

        if (catDoc) {
          query.$and = query.$and || [];
          query.$and.push({
            $or: [{ category: catDoc._id }, { subCategory: catDoc._id }],
          });
        }
      }

      if (stockStatus === 'in_stock') query.stockQuantity = { $gte: 10 };
      if (stockStatus === 'low_stock') query.stockQuantity = { $gt: 0, $lt: 10 };
      if (stockStatus === 'out_of_stock') query.stockQuantity = { $lte: 0 };

      const products = await Product.find(query)
        .populate('category', 'nameAr nameFr nameEn slug')
        .populate('subCategory', 'nameAr nameFr nameEn slug')
        .populate('brand', 'name slug logoUrl')
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json({
        success: true,
        products: products.map((p: any) => ({
          _id: p._id.toString(),
          name: p.name,
          nameAr: p.nameAr || p.name,
          nameFr: p.nameFr || '',
          nameEn: p.nameEn || '',
          slug: p.slug,
          brand: p.brand?.name || (typeof p.brand === 'string' ? p.brand : ''),
          brandId: p.brand?._id?.toString() || p.brand?.slug || '',
          category:
            p.category?.nameAr ||
            (typeof p.category === 'string' ? p.category : 'غير مصنف'),
          categorySlug: p.category?.slug || '',
          subCategory: p.subCategory?.nameAr || '',
          subCategorySlug: p.subCategory?.slug || '',
          price: p.price,
          originalPrice: p.originalPrice,
          discountPercentage: p.discountPercentage,
          stockQuantity: p.stockQuantity,
          inStock: p.inStock,
          images: p.images || [],
          sizeOrVolume: p.sizeOrVolume || '',
          descriptionFr: p.descriptionFr || '',
          descriptionEn: p.descriptionEn || '',
        })),
      });
    }
  } catch (err) {
    console.warn('MongoDB products query error:', err);
  }

  return NextResponse.json({
    success: true,
    products: [],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      nameFr,
      nameEn,
      slug,
      brand,
      category,
      subCategory,
      price,
      originalPrice,
      stockQuantity,
      sizeOrVolume,
      imageUrl,
      additionalImages = [],
      summary,
      shortDescriptionFr,
      shortDescriptionEn,
      description,
      descriptionFr,
      descriptionEn,
      usageInstructions,
      usageInstructionsFr,
      usageInstructionsEn,
      usageGuidelines,
      healthWarnings,
      healthWarningsFr,
      healthWarningsEn,
      inStock = true,
      isFeatured = false,
      tags = [],
    } = body;

    if (!name || !price) {
      return NextResponse.json(
        { success: false, message: 'اسم المستحضر والسعر مطلوبان' },
        { status: 400 }
      );
    }

    if (!imageUrl || !imageUrl.trim()) {
      return NextResponse.json(
        { success: false, message: 'صورة المستحضر مطلوبة' },
        { status: 400 }
      );
    }

    const cleanSlug = createSlug(slug || name, 'prod');

    const discountPercentage =
      originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    const resolvedUsage = (usageInstructions || usageGuidelines || '').trim();
    const resolvedWarnings = (healthWarnings || '').trim();

    let resolvedCategoryId = new mongoose.Types.ObjectId();
    let resolvedSubCategoryId: mongoose.Types.ObjectId | undefined = undefined;
    let resolvedSubSubCategoryId: mongoose.Types.ObjectId | undefined = undefined;
    let resolvedBrandId: mongoose.Types.ObjectId | undefined = undefined;

    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      if (category) {
        const catDoc = await Category.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(category) ? [{ _id: category }] : []),
            { slug: category },
            { nameAr: category },
          ],
        }).lean();
        if (catDoc) {
          resolvedCategoryId = catDoc._id as mongoose.Types.ObjectId;
        }
      }

      if (subCategory) {
        const subCatDoc = await Category.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(subCategory) ? [{ _id: subCategory }] : []),
            { slug: subCategory },
            { nameAr: subCategory },
          ],
        }).lean();
        if (subCatDoc) {
          resolvedSubCategoryId = subCatDoc._id as mongoose.Types.ObjectId;
        }
      }

      const subSubVal = body.subSubCategory || body.subSubCategorySlug;
      if (subSubVal) {
        const subSubCatDoc = await Category.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(subSubVal) ? [{ _id: subSubVal }] : []),
            { slug: subSubVal },
            { nameAr: subSubVal },
          ],
        }).lean();
        if (subSubCatDoc) {
          resolvedSubSubCategoryId = subSubCatDoc._id as mongoose.Types.ObjectId;
        }
      }

      if (brand) {
        const brandDoc = await Brand.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(brand) ? [{ _id: brand }] : []),
            { slug: brand },
            { name: brand },
          ],
        }).lean();
        if (brandDoc) {
          resolvedBrandId = brandDoc._id as mongoose.Types.ObjectId;
        }
      }
    }

    const productPayload: Record<string, any> = {
      name: name.trim(),
      nameAr: name.trim(),
      nameFr: nameFr?.trim() || '',
      nameEn: nameEn?.trim() || '',
      slug: cleanSlug,
      category: resolvedCategoryId,
      ...(resolvedSubCategoryId ? { subCategory: resolvedSubCategoryId } : {}),
      ...(resolvedSubSubCategoryId ? { subSubCategory: resolvedSubSubCategoryId } : {}),
      ...(resolvedBrandId ? { brand: resolvedBrandId } : {}),
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      discountPercentage,
      stockQuantity: Number(stockQuantity) || 0,
      inStock: Boolean(inStock),
      isFeatured: Boolean(isFeatured),
      tags: Array.isArray(tags) ? tags : [],
      images: [
        { url: imageUrl.trim(), alt: name.trim(), isPrimary: true },
        ...(Array.isArray(additionalImages)
          ? additionalImages
              .filter((u: any) => typeof u === 'string' && u.trim().length > 0 && u.trim() !== imageUrl.trim())
              .map((u: string) => ({
                url: u.trim(),
                alt: name.trim(),
                isPrimary: false,
              }))
          : []),
      ],
      sizeOrVolume: sizeOrVolume?.trim() || '',
      shortDescription: (summary || sizeOrVolume || '').trim(),
      shortDescriptionAr: (summary || sizeOrVolume || '').trim(),
      shortDescriptionFr: shortDescriptionFr?.trim() || '',
      shortDescriptionEn: shortDescriptionEn?.trim() || '',
      description: (description || '').trim(),
      descriptionAr: (description || '').trim(),
      descriptionFr: descriptionFr?.trim() || '',
      descriptionEn: descriptionEn?.trim() || '',
      usageInstructions: resolvedUsage || '',
      usageInstructionsFr: usageInstructionsFr?.trim() || '',
      usageInstructionsEn: usageInstructionsEn?.trim() || '',
      healthWarnings: resolvedWarnings || '',
      healthWarningsFr: healthWarningsFr?.trim() || '',
      healthWarningsEn: healthWarningsEn?.trim() || '',
      isOnlineVisible: true,
    };

    if (process.env.MONGODB_URI) {
      try {
        await connectToDatabase();
        const created = await Product.create(productPayload);
        return NextResponse.json({
          success: true,
          message: 'تم إضافة المستحضر بنجاح إلى قاعدة البيانات',
          product: created,
        });
      } catch (dbErr: any) {
        console.warn('MongoDB product create error:', dbErr);
        return NextResponse.json(
          { success: false, message: dbErr.message || 'خطأ أثناء حفظ المستحضر' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: 'تم حفظ المستحضر بنجاح',
      product: { _id: `prod_${Date.now()}`, ...productPayload },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'معرف المستحضر مطلوب للحذف' },
        { status: 400 }
      );
    }

    if (process.env.MONGODB_URI && mongoose.Types.ObjectId.isValid(id)) {
      try {
        await connectToDatabase();
        const prod = await Product.findById(id).lean();
        if (prod) {
          const images = (prod.images || []).map((img: any) =>
            typeof img === 'string' ? img : img?.url
          );
          await Product.findByIdAndDelete(id);
          await deleteUnreferencedR2Images(images);
        }

        return NextResponse.json({
          success: true,
          message: 'تم حذف المستحضر وصوره بنجاح من قاعدة البيانات و R2',
        });
      } catch (dbErr: any) {
        console.warn('MongoDB delete error:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'تم حذف المستحضر بنجاح',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

