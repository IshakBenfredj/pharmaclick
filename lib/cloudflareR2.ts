import crypto from 'crypto';

export interface PresignedUrlOptions {
  key: string;
  contentType?: string;
  expiresInSeconds?: number;
}

export interface PresignedUrlResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

function cleanEnv(val?: string): string {
  return (val || '').trim().replace(/^["']|["']$/g, '');
}

function getR2Config() {
  return {
    accountId: cleanEnv(process.env.CLOUDFLARE_R2_ACCOUNT_ID),
    accessKeyId: cleanEnv(process.env.CLOUDFLARE_R2_ACCESS_KEY_ID),
    secretAccessKey: cleanEnv(process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY),
    bucketName: cleanEnv(process.env.CLOUDFLARE_R2_BUCKET_NAME) || 'pharmaclick',
    publicBaseUrl: cleanEnv(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).replace(/\/+$/, ''),
  };
}

// Restrict R2 mutations to keys under uploads/ on this project's bucket
export function extractR2KeyFromUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const { publicBaseUrl } = getR2Config();
  if (!publicBaseUrl) return null;

  const trimmed = url.trim();
  if (!trimmed.startsWith(`${publicBaseUrl}/`)) return null;

  let key = trimmed.slice(publicBaseUrl.length + 1).split('?')[0].split('#')[0];
  try {
    key = decodeURIComponent(key);
  } catch {
  }

  if (!key.startsWith('uploads/') || key.includes('..')) return null;
  return key;
}

function signR2ObjectUrl(method: 'PUT' | 'DELETE', key: string, expiresInSeconds = 900): string {
  const { accountId, accessKeyId, secretAccessKey, bucketName } = getR2Config();

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error('إعدادات Cloudflare R2 غير مكتملة في ملف البيئة (.env.local).');
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = 'auto';
  const service = 's3';
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const cleanKey = key.replace(/^\/+/, '');
  const encodedPath = `/${bucketName}/${encodeURIComponent(cleanKey).replace(/%2F/g, '/')}`;

  const queryParams = new URLSearchParams();
  queryParams.set('X-Amz-Algorithm', 'AWS4-HMAC-SHA256');
  queryParams.set('X-Amz-Credential', `${accessKeyId}/${credentialScope}`);
  queryParams.set('X-Amz-Date', amzDate);
  queryParams.set('X-Amz-Expires', expiresInSeconds.toString());
  queryParams.set('X-Amz-SignedHeaders', 'host');

  const canonicalRequest = [
    method,
    encodedPath,
    queryParams.toString(),
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    crypto.createHash('sha256').update(canonicalRequest, 'utf8').digest('hex'),
  ].join('\n');

  const kDate = crypto.createHmac('sha256', `AWS4${secretAccessKey}`).update(dateStamp, 'utf8').digest();
  const kRegion = crypto.createHmac('sha256', kDate).update(region, 'utf8').digest();
  const kService = crypto.createHmac('sha256', kRegion).update(service, 'utf8').digest();
  const kSigning = crypto.createHmac('sha256', kService).update('aws4_request', 'utf8').digest();

  queryParams.set('X-Amz-Signature', crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex'));

  return `https://${host}${encodedPath}?${queryParams.toString()}`;
}

export async function deleteR2Object(key: string): Promise<boolean> {
  try {
    const res = await fetch(signR2ObjectUrl('DELETE', key), { method: 'DELETE' });
    if (res.ok || res.status === 404) return true;
    console.error('R2 delete failed:', key, res.status, await res.text().catch(() => ''));
    return false;
  } catch (err) {
    console.error('R2 delete exception:', key, err);
    return false;
  }
}

export function generateR2PresignedPutUrl({
  key,
  expiresInSeconds = 900,
}: PresignedUrlOptions): PresignedUrlResult {
  const accountId = cleanEnv(process.env.CLOUDFLARE_R2_ACCOUNT_ID);
  const accessKeyId = cleanEnv(process.env.CLOUDFLARE_R2_ACCESS_KEY_ID);
  const secretAccessKey = cleanEnv(process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY);
  const bucketName = cleanEnv(process.env.CLOUDFLARE_R2_BUCKET_NAME) || 'pharmaclick';
  const publicBaseUrl = cleanEnv(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).replace(/\/+$/, '');

  if (!accountId || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    throw new Error(
      'إعدادات Cloudflare R2 غير مكتملة في ملف البيئة (.env.local). تأكد من ضبط CLOUDFLARE_R2_ACCOUNT_ID و CLOUDFLARE_R2_ACCESS_KEY_ID و CLOUDFLARE_R2_SECRET_ACCESS_KEY و NEXT_PUBLIC_R2_PUBLIC_URL.'
    );
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = 'auto';
  const service = 's3';

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);

  const credential = `${accessKeyId}/${dateStamp}/${region}/${service}/aws4_request`;

  const cleanKey = key.replace(/^\/+/, '');
  const encodedPath = `/${bucketName}/${encodeURIComponent(cleanKey).replace(/%2F/g, '/')}`;

  // SigV4 requires canonical query params to be sorted alphabetically
  const queryParams = new URLSearchParams();
  queryParams.set('X-Amz-Algorithm', 'AWS4-HMAC-SHA256');
  queryParams.set('X-Amz-Credential', credential);
  queryParams.set('X-Amz-Date', amzDate);
  queryParams.set('X-Amz-Expires', expiresInSeconds.toString());
  queryParams.set('X-Amz-SignedHeaders', 'host');

  const canonicalQueryString = queryParams.toString();
  const canonicalHeaders = `host:${host}\n`;
  const signedHeaders = 'host';
  const payloadHash = 'UNSIGNED-PAYLOAD';

  const canonicalRequest = [
    'PUT',
    encodedPath,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const algorithm = 'AWS4-HMAC-SHA256';
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalRequestHash = crypto.createHash('sha256').update(canonicalRequest, 'utf8').digest('hex');

  const stringToSign = [
    algorithm,
    amzDate,
    credentialScope,
    canonicalRequestHash,
  ].join('\n');

  const kDate = crypto.createHmac('sha256', `AWS4${secretAccessKey}`).update(dateStamp, 'utf8').digest();
  const kRegion = crypto.createHmac('sha256', kDate).update(region, 'utf8').digest();
  const kService = crypto.createHmac('sha256', kRegion).update(service, 'utf8').digest();
  const kSigning = crypto.createHmac('sha256', kService).update('aws4_request', 'utf8').digest();

  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  queryParams.set('X-Amz-Signature', signature);

  const uploadUrl = `https://${host}${encodedPath}?${queryParams.toString()}`;
  const publicUrl = `${publicBaseUrl}/${cleanKey}`;

  return {
    uploadUrl,
    publicUrl,
    key: cleanKey,
  };
}
