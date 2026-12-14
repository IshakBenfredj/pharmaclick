import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Brand, Product } from '@/models';
import { deleteUnreferencedR2Images } from '@/lib/r2Cleanup';
import { createSlug, safeDecodeSlug } from '@/lib/slug';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      const dbBrands = await Brand.find({ isActive: { $ne: false } })
        .sort({ sortOrder: 1, name: 1 })
        .lean();

      const counts = await Product.aggregate([
        { $match: { isOnlineVisible: { $ne: false } } },
        { $group: { _id: '$brand', count: { $sum: 1 } } },
      ]);

      const countMap = new Map<string, number>();
      counts.forEach((c) => {
        if (c._id) {
          countMap.set(c._id.toString(), c.count);
        }
      });

      const brands = (dbBrands || []).map((b: any) => ({
        _id: b._id.toString(),
        name: b.name,
        nameAr: b.nameAr || b.name,
        nameFr: b.nameFr || '',
        nameEn: b.nameEn || '',
        slug: b.slug,
        logoUrl: b.logoUrl || '/images/default-brand.webp',
        description: b.description || '',
        descriptionFr: b.descriptionFr || '',
        descriptionEn: b.descriptionEn || '',
        countryOfOrigin: b.countryOfOrigin || '',
        countryOfOriginFr: b.countryOfOriginFr || '',
        countryOfOriginEn: b.countryOfOriginEn || '',
        isFeatured: Boolean(b.isFeatured),
        productsCount: countMap.get(b._id.toString()) || 0,
      }));

      return NextResponse.json({
        success: true,
        brands,
      });
    }

    return NextResponse.json({
      success: true,
      brands: [],
    });
  } catch (error: any) {
    console.error('API /api/brands GET error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء جلب العلامات التجارية' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      logoUrl,
      countryOfOrigin,
      description,
      isFeatured = true,
      sortOrder = 0,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'اسم العلامة التجارية مطلوب' },
        { status: 400 }
      );
    }

    const cleanSlug = createSlug(slug || name, 'brand');

    await connectToDatabase();

    const created: any = await Brand.create({
      name: name.trim(),
      slug: cleanSlug,
      logoUrl: logoUrl?.trim() || '/images/default-brand.webp',
      countryOfOrigin: countryOfOrigin?.trim() || '',
      description: description?.trim() || '',
      isFeatured: Boolean(isFeatured),
      sortOrder: Number(sortOrder) || 0,
      isActive: true,
    });

    return NextResponse.json({
      success: true,
      message: 'تم إضافة العلامة التجارية بنجاح في قاعدة البيانات',
      brand: {
        _id: created._id.toString(),
        name: created.name,
        slug: created.slug,
        logoUrl: created.logoUrl || '/images/default-brand.webp',
        countryOfOrigin: created.countryOfOrigin || '',
        description: created.description || '',
        isFeatured: Boolean(created.isFeatured),
        productsCount: 0,
      },
    });
  } catch (error: any) {
    console.error('API /api/brands POST error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في إضافة العلامة التجارية' },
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
        { success: false, message: 'معرف العلامة التجارية مطلوب للحذف' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const decodedId = safeDecodeSlug(id);
    const brandDoc = mongoose.Types.ObjectId.isValid(id)
      ? await Brand.findById(id).lean()
      : await Brand.findOne({ $or: [{ slug: id }, { slug: decodedId }] }).lean();

    if (brandDoc) {
      await Brand.findByIdAndDelete(brandDoc._id);

      if (brandDoc.logoUrl) {
        await deleteUnreferencedR2Images([brandDoc.logoUrl]);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'تم حذف العلامة التجارية وشعارها بنجاح من قاعدة البيانات و R2',
    });
  } catch (error: any) {
    console.error('API /api/brands DELETE error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في حذف العلامة التجارية' },
      { status: 500 }
    );
  }
}
