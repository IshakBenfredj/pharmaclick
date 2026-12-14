import React from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { MockProduct } from "@/lib/data/mockData";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models";
import { safeDecodeSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

function formatProductDoc(doc: any): MockProduct {
  const images =
    Array.isArray(doc.images) && doc.images.length > 0
      ? doc.images.map((img: any) => ({
          url: img.url || "/images/default-prod.webp",
          alt: img.alt || doc.name,
          isPrimary: Boolean(img.isPrimary),
        }))
      : [{ url: "/images/default-prod.webp", alt: doc.name, isPrimary: true }];

  return {
    _id: doc._id?.toString() || doc.slug,
    name: doc.name,
    nameAr: doc.nameAr || doc.name,
    nameFr: doc.nameFr || "",
    nameEn: doc.nameEn || "",
    slug: doc.slug,
    brand:
      doc.brand?.name ||
      (typeof doc.brand === "string" ? doc.brand : ""),
    brandId: doc.brand?._id?.toString() || doc.brand?.slug || "",
    category:
      doc.category?.nameAr ||
      (typeof doc.category === "string" ? doc.category : "مستحضرات معتمدة"),
    categorySlug: doc.category?.slug || doc.categorySlug || "skincare",
    subCategory: doc.subCategory?.nameAr || undefined,
    subCategorySlug: doc.subCategory?.slug || undefined,
    price: doc.price,
    originalPrice: doc.originalPrice,
    discountPercentage: doc.discountPercentage,
    images,
    inStock: doc.inStock ?? true,
    stockQuantity: doc.stockQuantity ?? 10,
    rating: doc.rating ?? 4.8,
    reviewsCount: doc.reviewsCount ?? 15,
    sizeOrVolume: doc.sizeOrVolume || "",
    shortDescription: doc.shortDescription || doc.shortDescriptionAr || "",
    shortDescriptionAr: doc.shortDescriptionAr || doc.shortDescription || "",
    shortDescriptionFr: doc.shortDescriptionFr || "",
    shortDescriptionEn: doc.shortDescriptionEn || "",
    variants: Array.isArray(doc.variants) ? doc.variants : [],
    description: doc.description || "",
    descriptionAr: doc.descriptionAr || doc.description || "",
    descriptionFr: doc.descriptionFr || "",
    descriptionEn: doc.descriptionEn || "",
    usageInstructions: doc.usageInstructions || "",
    usageInstructionsFr: doc.usageInstructionsFr || "",
    usageInstructionsEn: doc.usageInstructionsEn || "",
    healthWarnings: doc.healthWarnings || "",
    healthWarningsFr: doc.healthWarningsFr || "",
    healthWarningsEn: doc.healthWarningsEn || "",
    isFeatured: Boolean(doc.isFeatured),
    isBestSeller: Boolean(doc.orderCount && doc.orderCount > 10),
  };
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  let product: MockProduct | null = null;

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      const isObjectId = slug.match(/^[0-9a-fA-F]{24}$/);
      const orConditions: any[] = [{ slug: decodedSlug }, { slug }];
      if (isObjectId) {
        orConditions.push({ _id: slug });
      }

      const doc = await Product.findOne({
        $or: orConditions,
        isOnlineVisible: { $ne: false },
      })
        .populate("category", "nameAr nameFr slug")
        .populate("brand", "name logoUrl")
        .lean();

      if (doc) {
        product = formatProductDoc(doc);
      }
    } catch {
    }
  }

  if (!product) {
    return {
      title: "المستحضر غير موجود | PharmaClick",
    };
  }

  const primaryImage =
    product.images.find((img) => img.isPrimary)?.url ||
    product.images[0]?.url ||
    "/images/default-prod.webp";

  return {
    title: `${product.name} | PharmaClick`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      type: "article",
      images: [{ url: primaryImage, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: [primaryImage],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  let product: MockProduct | null = null;
  let relatedProducts: MockProduct[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();

      const isObjectId = slug.match(/^[0-9a-fA-F]{24}$/);
      const orConditions: any[] = [{ slug: decodedSlug }, { slug }];
      if (isObjectId) {
        orConditions.push({ _id: slug });
      }

      const doc = await Product.findOne({
        $or: orConditions,
        isOnlineVisible: { $ne: false },
      })
        .populate("category", "nameAr nameFr slug")
        .populate("subCategory", "nameAr nameFr slug")
        .populate("brand", "name logoUrl slug")
        .lean();

      if (doc) {
        product = formatProductDoc(doc);

        const relatedOrConditions: any[] = [
          { category: (doc.category as any)?._id || doc.category },
        ];
        if (doc.brand) {
          relatedOrConditions.push({ brand: (doc.brand as any)?._id || doc.brand });
        }

        const relatedDocs = await Product.find({
          _id: { $ne: doc._id },
          $or: relatedOrConditions,
          isOnlineVisible: { $ne: false },
        })
          .populate("category", "nameAr nameFr slug")
          .populate("brand", "name logoUrl slug")
          .limit(4)
          .lean();

        if (relatedDocs && relatedDocs.length > 0) {
          relatedProducts = relatedDocs.map(formatProductDoc);
        }
      }
    } catch (err) {
      console.error("Error fetching product from MongoDB:", err);
    }
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <ProductDetailClient
          product={product}
          relatedProducts={relatedProducts}
        />
      </main>

      <Footer />
    </div>
  );
}
