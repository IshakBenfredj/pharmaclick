import { connectToDatabase } from '@/lib/mongodb';
import { deleteR2Object, extractR2KeyFromUrl } from '@/lib/cloudflareR2';
import { Product, Brand, Category, Banner, Order } from '@/models';

async function isImageUrlReferenced(url: string): Promise<boolean> {
  const checks = await Promise.all([
    Product.exists({ 'images.url': url }),
    Brand.exists({ logoUrl: url }),
    Category.exists({ image: url }),
    Banner.exists({ $or: [{ imageUrlDesktop: url }, { imageUrlMobile: url }] }),
    Order.exists({ 'items.productImage': url }),
  ]);
  return checks.some(Boolean);
}

// Call after deleting or updating DB records so reference checks stay accurate
export async function deleteUnreferencedR2Images(
  urls: Array<string | null | undefined>
): Promise<string[]> {
  const unique = Array.from(
    new Set(urls.filter((u): u is string => typeof u === 'string' && u.trim() !== '').map((u) => u.trim()))
  );

  const candidates = unique.filter((u) => extractR2KeyFromUrl(u));
  if (candidates.length === 0) return [];

  await connectToDatabase();

  const deleted: string[] = [];
  for (const url of candidates) {
    try {
      if (await isImageUrlReferenced(url)) continue;
      const key = extractR2KeyFromUrl(url);
      if (key && (await deleteR2Object(key))) {
        deleted.push(url);
      }
    } catch (err) {
      console.error('R2 cleanup error for', url, err);
    }
  }

  return deleted;
}

