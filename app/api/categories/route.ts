import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Category, Product } from '@/models';
import { deleteUnreferencedR2Images } from '@/lib/r2Cleanup';
import { createSlug, safeDecodeSlug } from '@/lib/slug';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const topNav = searchParams.get('topNav') === 'true';
    const limit = parseInt(searchParams.get('limit') || (topNav ? '5' : '100'), 10);
    const rawSlug = searchParams.get('slug');
    const slug = rawSlug ? safeDecodeSlug(rawSlug) : null;
    const flat = searchParams.get('flat') === 'true' || searchParams.get('all') === 'true';

    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      if (flat) {
        const allDocs = await Category.find({ isActive: { $ne: false } })
          .sort({ sortOrder: 1, nameAr: 1 })
          .lean();

        const idMap = new Map<string, any>();
        allDocs.forEach((d: any) => idMap.set(d._id.toString(), d));

        const flatList = allDocs.map((cat: any) => {
          const pathSegments: string[] = [cat.nameAr];
          let currentParentId = cat.parentCategory ? cat.parentCategory.toString() : null;
          let depth = 0;

          while (currentParentId && idMap.has(currentParentId) && depth < 5) {
            const p = idMap.get(currentParentId);
            pathSegments.unshift(p.nameAr);
            currentParentId = p.parentCategory ? p.parentCategory.toString() : null;
            depth++;
          }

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
            parentCategory: cat.parentCategory ? cat.parentCategory.toString() : null,
            level: depth,
            pathAr: pathSegments.join(' > '),
            sortOrder: cat.sortOrder ?? 0,
            isActive: cat.isActive !== false,
          };
        });

        return NextResponse.json({
          success: true,
          categories: flatList,
        });
      }

      if (slug) {
        const category: any = await Category.findOne({
          $or: [{ slug }, { slug: rawSlug }],
          isActive: { $ne: false },
        })
          .populate({
            path: 'subCategories',
            populate: {
              path: 'subCategories',
            },
          })
          .lean();

        if (category) {
          const allDescendantIds: mongoose.Types.ObjectId[] = [];
          for (const sub of category.subCategories || []) {
            allDescendantIds.push(sub._id);
            for (const subSub of sub.subCategories || []) {
              allDescendantIds.push(subSub._id);
            }
          }

          const count = await Product.countDocuments({
            $or: [
              { category: category._id },
              { subCategory: category._id },
              ...(allDescendantIds.length > 0
                ? [
                    { category: { $in: allDescendantIds } },
                    { subCategory: { $in: allDescendantIds } },
                    { subSubCategory: { $in: allDescendantIds } },
                  ]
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
                parentCategory: s.parentCategory?.toString() || category._id.toString(),
                subCategories: (s.subCategories || []).map((ss: any) => ({
                  ...ss,
                  _id: ss._id?.toString(),
                  parentCategory: ss.parentCategory?.toString() || s._id.toString(),
                })),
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
        .populate({
          path: 'subCategories',
          populate: {
            path: 'subCategories',
          },
        })
        .lean();

      const formattedCategories = await Promise.all(
        (categories || []).map(async (cat: any) => {
          const directSubIds: mongoose.Types.ObjectId[] = [];
          const subSubIds: mongoose.Types.ObjectId[] = [];

          for (const sub of cat.subCategories || []) {
            directSubIds.push(sub._id);
            for (const subSub of sub.subCategories || []) {
              subSubIds.push(subSub._id);
            }
          }

          const allDescendantIds = [...directSubIds, ...subSubIds];

          const rootCount = await Product.countDocuments({
            $or: [
              { category: cat._id },
              { subCategory: cat._id },
              ...(allDescendantIds.length > 0
                ? [
                    { category: { $in: allDescendantIds } },
                    { subCategory: { $in: allDescendantIds } },
                    { subSubCategory: { $in: allDescendantIds } },
                  ]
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
            productCount: rootCount,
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
              parentCategory: sub.parentCategory?.toString() || cat._id.toString(),
              subCategories: (sub.subCategories || []).map((subSub: any) => ({
                _id: subSub._id?.toString(),
                nameAr: subSub.nameAr,
                nameFr: subSub.nameFr || '',
                nameEn: subSub.nameEn || '',
                slug: subSub.slug,
                icon: subSub.icon || sub.icon || 'ShoppingBag',
                image: subSub.image || sub.image || '/images/default-cat.webp',
                descriptionAr: subSub.descriptionAr || '',
                descriptionFr: subSub.descriptionFr || '',
                descriptionEn: subSub.descriptionEn || '',
                parentCategory: subSub.parentCategory?.toString() || sub._id.toString(),
              })),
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

    const cleanSlug = createSlug(slug || nameEn || nameFr || nameAr, 'cat');

    await connectToDatabase();

    const existingSlug = await Category.findOne({ slug: cleanSlug });
    const finalSlug = existingSlug ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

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
      slug: finalSlug,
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

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      _id,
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
      isActive,
    } = body;

    const targetId = id || _id;
    if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
      return NextResponse.json(
        { success: false, message: 'معرف القسم المطلوب تعديله غير صالح' },
        { status: 400 }
      );
    }

    if (!nameAr || !nameAr.trim()) {
      return NextResponse.json(
        { success: false, message: 'اسم القسم بالعربية مطلوب' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const existing: any = await Category.findById(targetId);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'القسم المطلوب تعديله غير موجود' },
        { status: 404 }
      );
    }

    let parentObjId: mongoose.Types.ObjectId | null = null;
    if (parentCategory && parentCategory !== 'none' && parentCategory !== '') {
      if (mongoose.Types.ObjectId.isValid(parentCategory)) {
        if (parentCategory.toString() === targetId.toString()) {
          return NextResponse.json(
            { success: false, message: 'لا يمكن تعيين القسم كأب لنفسه' },
            { status: 400 }
          );
        }

        // Guard against circular parent references
        let currentParent: any = await Category.findById(parentCategory);
        let depth = 0;
        while (currentParent && currentParent.parentCategory && depth < 10) {
          if (currentParent.parentCategory.toString() === targetId.toString()) {
            return NextResponse.json(
              {
                success: false,
                message: 'لا يمكن تعيين تصنيف فرعي ينحدر من هذا القسم كأب له (حلقة تكرارية)',
              },
              { status: 400 }
            );
          }
          currentParent = await Category.findById(currentParent.parentCategory);
          depth++;
        }

        parentObjId = new mongoose.Types.ObjectId(parentCategory);
      }
    }

    const cleanSlug = createSlug(slug || nameEn || nameFr || nameAr, 'cat');

    const slugConflict = await Category.findOne({
      slug: cleanSlug,
      _id: { $ne: targetId },
    });
    const finalSlug = slugConflict ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

    const oldImage = existing.image;
    existing.nameAr = nameAr.trim();
    existing.nameFr = nameFr?.trim() || '';
    existing.nameEn = nameEn?.trim() || '';
    existing.slug = finalSlug;
    if (icon) existing.icon = icon.trim();
    if (image) existing.image = image.trim();
    existing.descriptionAr = descriptionAr?.trim() || '';
    existing.descriptionFr = descriptionFr?.trim() || '';
    existing.descriptionEn = descriptionEn?.trim() || '';
    existing.parentCategory = parentObjId;
    if (typeof sortOrder !== 'undefined') existing.sortOrder = Number(sortOrder) || 0;
    if (typeof isActive !== 'undefined') existing.isActive = Boolean(isActive);

    await existing.save();

    if (oldImage && image && oldImage !== image) {
      await deleteUnreferencedR2Images([oldImage]);
    }

    return NextResponse.json({
      success: true,
      message: 'تم تحديث بيانات القسم بنجاح',
      category: existing,
    });
  } catch (error: any) {
    console.error('API /api/categories PUT error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في تحديث بيانات القسم' },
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

    const decodedId = safeDecodeSlug(id);
    const catDoc = mongoose.Types.ObjectId.isValid(id)
      ? await Category.findById(id).lean()
      : await Category.findOne({ $or: [{ slug: id }, { slug: decodedId }] }).lean();

    if (catDoc) {
      const targetId = catDoc._id;
      const subCats = await Category.find({ parentCategory: targetId }).lean();
      const subCatIds = subCats.map((s: any) => s._id);

      const subSubCats =
        subCatIds.length > 0
          ? await Category.find({ parentCategory: { $in: subCatIds } }).lean()
          : [];

      const imagesToDelete = [
        catDoc.image,
        ...subCats.map((s: any) => s.image),
        ...subSubCats.map((ss: any) => ss.image),
      ].filter(Boolean);

      if (subCatIds.length > 0) {
        await Category.deleteMany({ parentCategory: { $in: subCatIds } });
      }
      await Category.deleteMany({ parentCategory: targetId });
      await Category.findByIdAndDelete(targetId);

      await deleteUnreferencedR2Images(imagesToDelete);
    }

    return NextResponse.json({
      success: true,
      message: 'تم حذف القسم وكافة تفريعاته وصوره بنجاح من قاعدة البيانات و R2',
    });
  } catch (error: any) {
    console.error('API /api/categories DELETE error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في حذف القسم' },
      { status: 500 }
    );
  }
}
