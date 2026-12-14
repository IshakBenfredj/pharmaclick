import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, Category, Brand } from "@/models";
import { safeDecodeSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || searchParams.get("search") || "").trim();
    const category = searchParams.get("category") || "all";
    const brand = searchParams.get("brand") || "all";
    const onlyInStock = searchParams.get("inStock") === "true";
    const maxPrice = Number(searchParams.get("maxPrice")) || 0;
    const sortBy = searchParams.get("sortBy") || "featured";

    let dbProductsList: any[] = [];

    if (process.env.MONGODB_URI) {
      try {
        await connectToDatabase();

        const mongoQuery: Record<string, any> = {
          isOnlineVisible: { $ne: false },
        };

        if (query) {
          const regex = new RegExp(query, "i");
          mongoQuery.$or = [
            { name: { $regex: regex } },
            { nameAr: { $regex: regex } },
            { nameFr: { $regex: regex } },
            { nameEn: { $regex: regex } },
            { slug: { $regex: regex } },
            { tags: { $in: [regex] } },
            { shortDescription: { $regex: regex } },
            { description: { $regex: regex } },
          ];
        }

        if (onlyInStock) {
          mongoQuery.inStock = true;
          mongoQuery.stockQuantity = { $gt: 0 };
        }

        if (maxPrice > 0) {
          mongoQuery.price = { $lte: maxPrice };
        }

        if (category && category !== "all") {
          const decodedCat = safeDecodeSlug(category);
          const isCatId = category.match(/^[0-9a-fA-F]{24}$/);
          const catConditions: any[] = [{ slug: decodedCat }, { slug: category }];
          if (isCatId) catConditions.push({ _id: category });

          const catDoc = await Category.findOne({
            $or: catConditions,
          }).lean();

          if (catDoc) {
            const directChilds = await Category.find({ parentCategory: catDoc._id }).lean();
            const childIds = directChilds.map((c: any) => c._id);
            const subSubChilds =
              childIds.length > 0
                ? await Category.find({ parentCategory: { $in: childIds } }).lean()
                : [];
            const allFamilyIds = [
              catDoc._id,
              ...childIds,
              ...subSubChilds.map((c: any) => c._id),
            ];
            const allFamilySlugs = [
              catDoc.slug,
              ...directChilds.map((c: any) => c.slug),
              ...subSubChilds.map((c: any) => c.slug),
            ];

            mongoQuery.$and = mongoQuery.$and || [];
            mongoQuery.$and.push({
              $or: [
                { category: { $in: allFamilyIds } },
                { subCategory: { $in: allFamilyIds } },
                { subSubCategory: { $in: allFamilyIds } },
                { categorySlug: { $in: allFamilySlugs } },
                { subCategorySlug: { $in: allFamilySlugs } },
              ],
            });
          }
        }

        if (brand && brand !== "all") {
          const decodedBrand = safeDecodeSlug(brand);
          const isBrandId = brand.match(/^[0-9a-fA-F]{24}$/);
          const brandConditions: any[] = [
            { slug: decodedBrand },
            { slug: brand },
            { name: decodedBrand },
            { name: brand },
          ];
          if (isBrandId) brandConditions.push({ _id: brand });

          const brandDoc = await Brand.findOne({
            $or: brandConditions,
          }).lean();

          if (brandDoc) {
            mongoQuery.$and = mongoQuery.$and || [];
            mongoQuery.$and.push({
              $or: [{ brand: brandDoc._id }, { brand: brandDoc.name }],
            });
          }
        }

        let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
        if (sortBy === "price_asc") sortOptions = { price: 1 };
        if (sortBy === "price_desc") sortOptions = { price: -1 };
        if (sortBy === "discount") sortOptions = { discountPercentage: -1, price: 1 };
        if (sortBy === "popular") sortOptions = { orderCount: -1, rating: -1 };

        const docs = await Product.find(mongoQuery)
          .populate("category", "nameAr nameFr nameEn slug")
          .populate("subCategory", "nameAr nameFr nameEn slug")
          .populate("brand", "name logoUrl slug")
          .sort(sortOptions)
          .lean();

        if (docs && docs.length > 0) {
          dbProductsList = docs.map((p: any) => ({
            _id: p._id.toString(),
            name: p.name,
            nameAr: p.nameAr || p.name,
            nameFr: p.nameFr || "",
            nameEn: p.nameEn || "",
            slug: p.slug,
            brand:
              p.brand?.name ||
              (typeof p.brand === "string" ? p.brand : ""),
            brandId: p.brand?._id?.toString() || p.brand?.slug || "",
            price: p.price,
            originalPrice: p.originalPrice,
            discountPercentage: p.discountPercentage,
            image: p.images?.[0]?.url || "/images/default-prod.webp",
            images: p.images || [],
            category:
              p.category?.nameAr ||
              (typeof p.category === "string" ? p.category : "مستحضرات معتمدة"),
            categorySlug: p.category?.slug || p.categorySlug || "skincare",
            subCategory: p.subCategory?.nameAr || undefined,
            subCategorySlug: p.subCategory?.slug || undefined,
            inStock: p.inStock ?? true,
            stockQuantity: p.stockQuantity ?? 10,
            rating: p.rating ?? 4.8,
            reviewsCount: p.reviewsCount ?? 12,
            sizeOrVolume: p.sizeOrVolume || "",
            isBestSeller: Boolean(p.orderCount && p.orderCount > 10),
            isFeatured: Boolean(p.isFeatured),
          }));
        }
      } catch (err) {
        console.error("MongoDB query error in /api/products:", err);
      }
    }

    return NextResponse.json({
      success: true,
      count: dbProductsList.length,
      products: dbProductsList,
    });
  } catch (error: any) {
    console.error("API /api/products error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
