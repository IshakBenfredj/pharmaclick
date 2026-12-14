import { NextRequest, NextResponse } from 'next/server';
import { deleteUnreferencedR2Images } from '@/lib/r2Cleanup';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    let urls: unknown = [];
    const raw = await req.text();
    if (raw) {
      const body = JSON.parse(raw);
      urls = body?.urls ?? (body?.url ? [body.url] : []);
    }

    if (!Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json({ success: true, deleted: [] });
    }

    const deleted = await deleteUnreferencedR2Images(urls.slice(0, 20) as string[]);

    return NextResponse.json({ success: true, deleted });
  } catch (error: any) {
    console.error('R2 discard error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'فشل حذف الصور من R2' },
      { status: 500 }
    );
  }
}

