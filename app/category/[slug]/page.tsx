import React from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { connectToDatabase } from "@/lib/mongodb";
import { Category, Product } from "@/models";
import { safeDecodeSlug } from "@/lib/slug";
import {
  CategoryViewClient,
  CategoryDetailData,
  CategoryProductItem,
} from "@/components/category/CategoryViewClient";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ sub?: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  let categoryName = "القسم";
  let description =
    "تصفح مستحضرات العناية والصحة المعتمدة في PharmaClick مع توصيل لكافة الـ 69 ولاية.";
  let image = "/images/default-cat.webp";

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      const catDoc: any = await Category.findOne({
        $or: [{ slug: decodedSlug }, { slug }],
        isActive: { $ne: false },
      }).lean();
      if (catDoc) {
        categoryName = catDoc.nameAr;
        if (catDoc.descriptionAr) description = catDoc.descriptionAr;
        if (catDoc.image) image = catDoc.image;
      }
    } catch {
    }
  }

  const title = `${categoryName} | PharmaClick`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: image, alt: categoryName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  const search = searchParams ? await searchParams : {};
  let autoSelectSub = search?.sub ? safeDecodeSlug(search.sub) : undefined;

  let categoryData: CategoryDetailData | null = null;
  let childIds: any[] = [];
  let childSlugs: string[] = [];
  let childNames: string[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();

      let catDoc: any = await Category.findOne({
        $or: [{ slug: decodedSlug }, { slug }],
        isActive: { $ne: false },
      })
        .populate({
          path: "subCategories",
          populate: {
            path: "subCategories",
          },
        })
        .lean();

      if (catDoc && catDoc.parentCategory) {
        autoSelectSub = catDoc.slug;
        let current = catDoc;
        let depth = 0;
        while (current.parentCategory && depth < 5) {
          const p: any = await Category.findById(current.parentCategory).lean();
          if (!p) break;
          current = p;
          depth++;
        }
        catDoc = await Category.findById(current._id)
          .populate({
            path: "subCategories",
            populate: {
              path: "subCategories",
            },
          })
          .lean();
      }

      if (catDoc) {
        categoryData = {
          _id: catDoc._id.toString(),
          nameAr: catDoc.nameAr,
          nameFr: catDoc.nameFr,
          nameEn: catDoc.nameEn,
          slug: catDoc.slug,
          icon: catDoc.icon,
          image: catDoc.image || "/images/default-cat.webp",
          descriptionAr: catDoc.descriptionAr,
          descriptionFr: catDoc.descriptionFr,
          descriptionEn: catDoc.descriptionEn,
          subCategories: (catDoc.subCategories || []).map((s: any) => ({
            _id: s._id?.toString(),
            nameAr: s.nameAr,
            nameFr: s.nameFr,
            nameEn: s.nameEn,
            slug: s.slug,
            image: s.image,
            descriptionAr: s.descriptionAr,
            descriptionFr: s.descriptionFr,
            descriptionEn: s.descriptionEn,
            subCategories: (s.subCategories || []).map((ss: any) => ({
              _id: ss._id?.toString(),
              nameAr: ss.nameAr,
              nameFr: ss.nameFr,
              nameEn: ss.nameEn,
              slug: ss.slug,
              image: ss.image,
              descriptionAr: ss.descriptionAr,
              descriptionFr: ss.descriptionFr,
              descriptionEn: ss.descriptionEn,
            })),
          })),
        };

        childIds = [];
        childSlugs = [];
        childNames = [];
        for (const sub of catDoc.subCategories || []) {
          childIds.push(sub._id);
          childSlugs.push(sub.slug);
          childNames.push(sub.nameAr);
          for (const subSub of sub.subCategories || []) {
            childIds.push(subSub._id);
            childSlugs.push(subSub.slug);
            childNames.push(subSub.nameAr);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching category from MongoDB:", err);
    }
  }

  if (!categoryData) {
    notFound();
  }

  let productsList: CategoryProductItem[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();

      const queryConditions: any[] = [
        { categorySlug: categoryData.slug },
        { category: categoryData._id },
      ];

      if (childIds.length > 0) {
        queryConditions.push({ subCategory: { $in: childIds } });
        queryConditions.push({ subSubCategory: { $in: childIds } });
        queryConditions.push({ category: { $in: childIds } });
      }

      if (childSlugs.length > 0) {
        queryConditions.push({ subCategorySlug: { $in: childSlugs } });
      }

      const dbProds = await Product.find({
        $or: queryConditions,
        isOnlineVisible: { $ne: false },
      })
        .populate("category", "nameAr nameFr slug")
        .populate("subCategory", "nameAr nameFr slug image")
        .populate("brand", "name logoUrl")
        .sort({ orderCount: -1, createdAt: -1 })
        .lean();

      if (dbProds && dbProds.length > 0) {
        productsList = dbProds.map((p: any) => {
          const subCatSlug = p.subCategory?.slug || p.subCategorySlug || "";
          const subCatName =
            p.subCategory?.nameAr ||
            (typeof p.subCategory === "string" ? p.subCategory : "");

          const isChild =
            childSlugs.includes(subCatSlug) || childNames.includes(subCatName);

          const isDirectParent = !isChild || !subCatSlug;

          return {
            _id: p._id.toString(),
            name: p.name,
            nameAr: p.nameAr || p.name,
            nameFr: p.nameFr || "",
            nameEn: p.nameEn || "",
            slug: p.slug,
            brand:
              p.brand?.name ||
              (typeof p.brand === "string" ? p.brand : "PharmaClick"),
            price: p.price,
            originalPrice: p.originalPrice,
            discountPercentage: p.discountPercentage,
            image: p.images?.[0]?.url || "/images/default-prod.webp",
            images: p.images || [],
            category:
              p.category?.nameAr ||
              (typeof p.category === "string"
                ? p.category
                : categoryData!.nameAr),
            categorySlug: p.category?.slug || categoryData!.slug,
            subCategory: subCatName || undefined,
            subCategorySlug: subCatSlug || undefined,
            isDirectParent,
            inStock: p.inStock,
            sizeOrVolume: p.sizeOrVolume || "",
            isBestSeller: p.isBestSeller,
          };
        });
      }
    } catch (err) {
      console.error("Error fetching category products from MongoDB:", err);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CategoryViewClient
          category={categoryData}
          initialProducts={productsList}
          initialSubSlug={autoSelectSub}
        />
      </main>

      <Footer />
    </div>
  );
}
