import { NextRequest, NextResponse } from 'next/server';
import { generateR2PresignedPutUrl } from '@/lib/cloudflareR2';
import { checkRateLimit } from '@/lib/rateLimit';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'avif', 'jfif'];
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'image/avif',
  'application/octet-stream',
];

function inferMimeFromExt(ext: string, provided?: string): string {
  const clean = (provided || '').toLowerCase().trim();
  if (clean && clean !== 'application/octet-stream') return clean;
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'svg':
      return 'image/svg+xml';
    case 'gif':
      return 'image/gif';
    case 'avif':
      return 'image/avif';
    default:
      return 'image/jpeg';
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateLimitResult = checkRateLimit(req, {
      limit: 60,
      windowMs: 10 * 60 * 1000,
      prefix: 'upload',
    });

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'تم تجاوز الحد الأقصى لطلبات رفع الصور، يرجى المحاولة بعد قليل.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfterSeconds),
          },
        }
      );
    }

    const reqContentType = req.headers.get('content-type') || '';

    if (reqContentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const folderInput = (formData.get('folder') as string) || 'products';

      if (!file) {
        return NextResponse.json(
          { success: false, message: 'لم يتم إرفاق أي ملف للرفع' },
          { status: 400 }
        );
      }

      const filename = file.name || 'image.png';
      const fileSize = file.size;
      const fileExt = filename.split('.').pop()?.toLowerCase() || 'png';

      if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
        return NextResponse.json(
          {
            success: false,
            message: `امتداد الملف غير مدعوم (.${fileExt}). الامتدادات المسموحة هي: ${ALLOWED_EXTENSIONS.join(', ')}`,
          },
          { status: 400 }
        );
      }

      const normalizedContentType = inferMimeFromExt(fileExt, file.type);
      if (!ALLOWED_MIME_TYPES.includes(normalizedContentType)) {
        return NextResponse.json(
          {
            success: false,
            message: `نوع الصورة غير مسموح (${normalizedContentType}).`,
          },
          { status: 400 }
        );
      }

      if (fileSize > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            success: false,
            message: `حجم الصورة (${(fileSize / (1024 * 1024)).toFixed(1)} ميجابايت) يتجاوز الحد الأقصى المسموح به (25 ميجابايت).`,
          },
          { status: 400 }
        );
      }

      const cleanFilename =
        filename
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9.-]/g, '-')
          .replace(/-+/g, '-') || `img.${fileExt}`;

      const cleanFolder = ['products', 'banners', 'brands', 'categories', 'prescriptions'].includes(folderInput)
        ? folderInput
        : 'products';

      const timestamp = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 7);
      const key = `uploads/${cleanFolder}/${timestamp}-${randomSuffix}-${cleanFilename}`;

      const { uploadUrl, publicUrl } = generateR2PresignedPutUrl({
        key,
        contentType: normalizedContentType,
        expiresInSeconds: 900,
      });

      const arrayBuffer = await file.arrayBuffer();
      const r2Res = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': normalizedContentType,
        },
        body: Buffer.from(arrayBuffer),
      });

      if (!r2Res.ok) {
        const errText = await r2Res.text().catch(() => '');
        console.error('Cloudflare R2 server PUT error:', r2Res.status, errText);
        return NextResponse.json(
          {
            success: false,
            message: `فشل رفع الملف إلى Cloudflare R2 (الحالة: ${r2Res.status}).`,
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        success: true,
        publicUrl,
        key,
        message: 'تم رفع الصورة فعلياً إلى Cloudflare R2 وحفظ الرابط العام بنجاح',
      });
    }

    const body = await req.json();
    const { filename, contentType, fileSize, folder = 'products' } = body;

    if (!filename || typeof filename !== 'string') {
      return NextResponse.json(
        { success: false, message: 'اسم الملف مطلوب ويجب أن يكون نصاً صالحاً' },
        { status: 400 }
      );
    }

    const fileExt = filename.split('.').pop()?.toLowerCase() || 'png';
    if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
      return NextResponse.json(
        {
          success: false,
          message: `امتداد الملف غير مدعوم (.${fileExt}). الامتدادات المسموحة هي: ${ALLOWED_EXTENSIONS.join(', ')}`,
        },
        { status: 400 }
      );
    }

    const normalizedContentType = inferMimeFromExt(fileExt, contentType);

    if (fileSize && typeof fileSize === 'number' && fileSize > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: `حجم الصورة (${(fileSize / (1024 * 1024)).toFixed(1)} ميجابايت) يتجاوز الحد الأقصى المسموح به (25 ميجابايت).`,
        },
        { status: 400 }
      );
    }

    const cleanFilename =
      filename
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, '-')
        .replace(/-+/g, '-') || `img.${fileExt}`;

    const cleanFolder = ['products', 'banners', 'brands', 'categories', 'prescriptions'].includes(folder)
      ? folder
      : 'products';

    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const key = `uploads/${cleanFolder}/${timestamp}-${randomSuffix}-${cleanFilename}`;

    const { publicUrl } = generateR2PresignedPutUrl({
      key,
      contentType: normalizedContentType,
      expiresInSeconds: 900,
    });

    // Proxy through same-origin endpoint to avoid direct R2 CORS/extension blocking
    const localProxyUploadUrl = `/api/upload/presigned-url?key=${encodeURIComponent(key)}&contentType=${encodeURIComponent(normalizedContentType)}`;

    return NextResponse.json({
      success: true,
      uploadUrl: localProxyUploadUrl,
      publicUrl,
      key,
      message: 'تم التحقق الأمني وتوليد رابط الرفع بنجاح',
    });
  } catch (error: any) {
    console.error('R2 upload / presigned URL error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في رفع الصورة إلى التخزين السحابي' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');
    const contentType = searchParams.get('contentType') || req.headers.get('content-type') || 'image/jpeg';

    if (!key) {
      return NextResponse.json(
        { success: false, message: 'مفتاح الملف (key) مفقود' },
        { status: 400 }
      );
    }

    const { uploadUrl, publicUrl } = generateR2PresignedPutUrl({
      key,
      contentType,
      expiresInSeconds: 900,
    });

    const arrayBuffer = await req.arrayBuffer();
    const r2Res = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: Buffer.from(arrayBuffer),
    });

    if (!r2Res.ok) {
      const errText = await r2Res.text().catch(() => '');
      console.error('Cloudflare R2 PUT proxy error:', r2Res.status, errText);
      return NextResponse.json(
        {
          success: false,
          message: `فشل رفع الملف إلى Cloudflare R2 (الحالة: ${r2Res.status})`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      publicUrl,
      key,
    });
  } catch (error: any) {
    console.error('R2 PUT proxy exception:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل في رفع الملف إلى R2' },
      { status: 500 }
    );
  }
}
