import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Banner } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      const now = new Date();
      const dbBanners = await Banner.find({
        isActive: true,
        $and: [
          { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
          { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
        ],
      })
        .sort({ sortOrder: 1, createdAt: -1 })
        .lean();

      const banners = (dbBanners || []).map((b: any) => ({
        _id: b._id.toString(),
        title: b.title,
        titleAr: b.title,
        titleFr: b.titleFr || '',
        titleEn: b.titleEn || '',
        subtitle: b.subtitle || '',
        subtitleAr: b.subtitle || '',
        subtitleFr: b.subtitleFr || '',
        subtitleEn: b.subtitleEn || '',
        badgeText: b.badgeText || 'عرض حصري',
        badgeTextFr: b.badgeTextFr || '',
        badgeTextEn: b.badgeTextEn || '',
        imageUrlDesktop: b.imageUrlDesktop,
        imageUrlMobile: b.imageUrlMobile || b.imageUrlDesktop,
        linkUrl: b.linkUrl,
        buttonText: b.buttonText || 'اكتشف الآن',
        buttonTextFr: b.buttonTextFr || '',
        buttonTextEn: b.buttonTextEn || '',
        sortOrder: b.sortOrder ?? 0,
      }));

      return NextResponse.json({
        success: true,
        banners,
      });
    }

    return NextResponse.json({
      success: true,
      banners: [],
    });
  } catch (error: any) {
    console.warn('GET /api/banners error:', error?.message);
    return NextResponse.json({
      success: true,
      banners: [],
    });
  }
}
