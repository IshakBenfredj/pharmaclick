import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Category, Product } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const topNav = searchParams.get('topNav') === 'true';
    const limit = parseInt(searchParams.get('limit') || (topNav ? '5' : '50'), 10);
    const slug = searchParams.get('slug');

    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      if (slug) {
        const category: any = await Category.findOne({ slug, isActive: { $ne: false } })
          .populate('subCategories')
          .lean();

        if (category) {
          const childIds = (category.subCategories || []).map((s: any) => s._id);
          const count = await Product.countDocuments({
            $or: [
              { category: category._id },
              { subCategory: category._id },
              ...(childIds.length > 0
                ? [{ category: { $in: childIds } }, { subCategory: { $in: childIds } }]
                : []),
            ],
            isOnlineVisible: { $ne: false },
          });

          return NextResponse.json({
            success: true,
            category: {
              ...category,
              _id: category._id.toString(),
              productCount: count,
              subCategories: (category.subCategories || []).map((s: any) => ({
                ...s,
                _id: s._id?.toString(),
              })),
            },
          });
        }
        return NextResponse.json({ success: false, category: null }, { status: 404 });
      }

      const query: Record<string, any> = {
        parentCategory: null,
        isActive: { $ne: false },
      };

      const categories = await Category.find(query)
        .sort({ sortOrder: 1, createdAt: 1 })
        .limit(limit)
        .populate('subCategories')
        .lean();

      // Calculate product counts per category
      const formattedCategories = await Promise.all(
        (categories || []).map(async (cat: any) => {
          const childIds = (cat.subCategories || []).map((s: any) => s._id);
          const count = await Product.countDocuments({
            $or: [
              { category: cat._id },
              { subCategory: cat._id },
              ...(childIds.length > 0
                ? [{ category: { $in: childIds } }, { subCategory: { $in: childIds } }]
                : []),
            ],
            isOnlineVisible: { $ne: false },
          });

          return {
            _id: cat._id.toString(),
            nameAr: cat.nameAr,
            nameFr: cat.nameFr || '',
            nameEn: cat.nameEn || '',
            slug: cat.slug,
            icon: cat.icon || 'ShoppingBag',
            image: cat.image || '/images/default-cat.webp',
            descriptionAr: cat.descriptionAr || '',
            descriptionFr: cat.descriptionFr || '',
            descriptionEn: cat.descriptionEn || '',
            sortOrder: cat.sortOrder ?? 0,
            productCount: count,
            subCategories: (cat.subCategories || []).map((sub: any) => ({
              _id: sub._id?.toString(),
              nameAr: sub.nameAr,
              nameFr: sub.nameFr || '',
              nameEn: sub.nameEn || '',
              slug: sub.slug,
              icon: sub.icon || cat.icon || 'ShoppingBag',
              image: sub.image || cat.image || '/images/default-cat.webp',
              descriptionAr: sub.descriptionAr || '',
              descriptionFr: sub.descriptionFr || '',
              descriptionEn: sub.descriptionEn || '',
            })),
          };
        })
      );

      return NextResponse.json({
        success: true,
        categories: formattedCategories,
      });
    }

    return NextResponse.json({
      success: true,
      categories: [],
    });
  } catch (error: any) {
    console.error('API /api/categories GET error:', error);
    return NextResponse.json(
      { success: false, message: 'حدث خطأ أثناء جلب التصنيفات', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      nameAr,
      nameFr,
      nameEn,
      slug,
      icon,
      image,
      descriptionAr,
      descriptionFr,
      descriptionEn,
      parentCategory,
      sortOrder,
    } = body;

    if (!nameAr || !nameAr.trim()) {
      return NextResponse.json(
        { success: false, message: 'اسم القسم بالعربية مطلوب' },
        { status: 400 }
      );
    }

    const cleanSlug = (
      slug ||
      nameEn ||
      nameFr ||
      nameAr
    )
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
      .replace(/\s+/g, '-') || `cat-${Date.now()}`;

    await connectToDatabase();

    let parentObjId: mongoose.Types.ObjectId | null = null;
    if (parentCategory && parentCategory !== 'none' && parentCategory !== '') {
      if (mongoose.Types.ObjectId.isValid(parentCategory)) {
        parentObjId = new mongoose.Types.ObjectId(parentCategory);
      } else {
        const parentDoc = await Category.findOne({ slug: parentCategory });
        if (parentDoc) parentObjId = parentDoc._id as mongoose.Types.ObjectId;
      }
    }

    const created: any = await Category.create({
      nameAr: nameAr.trim(),
      nameFr: nameFr?.trim() || '',
      nameEn: nameEn?.trim() || '',
      slug: cleanSlug,
      icon: icon?.trim() || 'ShoppingBag',
      image: image?.trim() || '/images/default-cat.webp',
      descriptionAr: descriptionAr?.trim() || '',
      descriptionFr: descriptionFr?.trim() || '',
      descriptionEn: descriptionEn?.trim() || '',
      parentCategory: parentObjId,
      sortOrder: Number(sortOrder) || 0,
      isActive: true,
    });

    return NextResponse.json({
      success: true,
      message: 'تم إضافة القسم بنجاح في قاعدة البيانات',
      category: {
        _id: created._id.toString(),
        nameAr: created.nameAr,
        nameFr: created.nameFr || '',
        nameEn: created.nameEn || '',
        slug: created.slug,
        icon: created.icon,
        image: created.image,
        descriptionAr: created.descriptionAr || '',
        descriptionFr: created.descriptionFr || '',
        descriptionEn: created.descriptionEn || '',
        parentCategory: created.parentCategory?.toString() || null,
        productCount: 0,
        subCategories: [],
      },
    });
  } catch (error: any) {
    console.error('API /api/categories POST error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في إضافة القسم' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'معرف القسم مطلوب للحذف' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    if (mongoose.Types.ObjectId.isValid(id)) {
      // Also delete any subcategories under this parent category
      await Category.deleteMany({ parentCategory: id });
      await Category.findByIdAndDelete(id);
    } else {
      const cat = await Category.findOne({ slug: id });
      if (cat) {
        await Category.deleteMany({ parentCategory: cat._id });
        await Category.findByIdAndDelete(cat._id);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'تم حذف القسم بنجاح من قاعدة البيانات',
    });
  } catch (error: any) {
    console.error('API /api/categories DELETE error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في حذف القسم' },
      { status: 500 }
    );
  }
}
