import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BrandDetailClient } from "@/components/brands/BrandDetailClient";
import { connectToDatabase } from "@/lib/mongodb";
import { Brand, Product } from "@/models";
import { MockBrand } from "@/lib/data/mockData";
import { safeDecodeSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

interface BrandDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BrandDetailPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  let brandName = "العلامة التجارية";
  let description =
    "تصفح مستحضرات العلامة التجارية المعتمدة في PharmaClick مع توصيل لـ 69 ولاية.";

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      const isObjectId = slug.match(/^[0-9a-fA-F]{24}$/);
      const orConditions: any[] = [{ slug: decodedSlug }, { slug }];
      if (isObjectId) orConditions.push({ _id: slug });

      const bDoc = await Brand.findOne({
        $or: orConditions,
        isActive: { $ne: false },
      }).lean();

      if (bDoc) {
        brandName = bDoc.name;
        if (bDoc.description) description = bDoc.description;
      }
    } catch {
    }
  }

  const title = `${brandName} | PharmaClick`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BrandDetailPage({
  params,
}: BrandDetailPageProps) {
  const { slug } = await params;
  const decodedSlug = safeDecodeSlug(slug);
  let brand: MockBrand | null = null;
  let products: any[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();

      const isObjectId = slug.match(/^[0-9a-fA-F]{24}$/);
      const orConditions: any[] = [{ slug: decodedSlug }, { slug }];
      if (isObjectId) orConditions.push({ _id: slug });

      const bDoc: any = await Brand.findOne({
        $or: orConditions,
        isActive: { $ne: false },
      }).lean();

      if (bDoc) {
        brand = {
          _id: bDoc._id.toString(),
          name: bDoc.name,
          nameAr: bDoc.nameAr || bDoc.name,
          nameFr: bDoc.nameFr || "",
          nameEn: bDoc.nameEn || "",
          slug: bDoc.slug,
          logoUrl: bDoc.logoUrl || "/images/default-brand.webp",
          description: bDoc.description || "",
          descriptionFr: bDoc.descriptionFr || "",
          descriptionEn: bDoc.descriptionEn || "",
          countryOfOrigin: bDoc.countryOfOrigin || "",
          countryOfOriginFr: bDoc.countryOfOriginFr || "",
          countryOfOriginEn: bDoc.countryOfOriginEn || "",
          isFeatured: Boolean(bDoc.isFeatured),
        };

        const dbProds = await Product.find({
          $or: [{ brand: bDoc._id }, { brand: bDoc.name }],
          isOnlineVisible: { $ne: false },
        })
          .populate("category", "nameAr nameFr slug")
          .sort({ orderCount: -1, createdAt: -1 })
          .lean();

        if (dbProds && dbProds.length > 0) {
          products = dbProds.map((p: any) => ({
            _id: p._id.toString(),
            name: p.name,
            nameAr: p.nameAr || p.name,
            nameFr: p.nameFr || "",
            nameEn: p.nameEn || "",
            slug: p.slug,
            brand: bDoc.name,
            price: p.price,
            originalPrice: p.originalPrice,
            discountPercentage: p.discountPercentage,
            image: p.images?.[0]?.url || "/images/default-prod.webp",
            category:
              p.category?.nameAr ||
              (typeof p.category === "string" ? p.category : "مستحضرات معتمدة"),
            inStock: p.inStock ?? true,
            sizeOrVolume: p.sizeOrVolume || "",
          }));
        }
      }
    } catch (err) {
      console.error("Error fetching brand details from MongoDB:", err);
    }
  }

  if (!brand) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />
      <BrandDetailClient brand={brand} products={products} />
      <Footer />
    </div>
  );
}
