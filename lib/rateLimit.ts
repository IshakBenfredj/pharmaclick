import { NextRequest } from "next/server";

interface RateLimitOptions {
  limit: number;
  windowMs: number;
  prefix?: string;
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      if (now > record.resetAt) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}

export function getClientIp(req: NextRequest): string {
  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  const xRealIp = req.headers.get("x-real-ip");
  if (xRealIp) return xRealIp.trim();

  const xForwardedFor = req.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const ips = xForwardedFor.split(",");
    if (ips[0]) return ips[0].trim();
  }

  return "127.0.0.1";
}

export function checkRateLimit(
  req: NextRequest,
  options: RateLimitOptions
): {
  success: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
} {
  const ip = getClientIp(req);
  const prefix = options.prefix || "global";
  const key = `${prefix}:${ip}`;
  const now = Date.now();

  const existingRecord = rateLimitMap.get(key);

  if (!existingRecord || now > existingRecord.resetAt) {
    rateLimitMap.set(key, {
      count: 1,
      resetAt: now + options.windowMs,
    });

    return {
      success: true,
      limit: options.limit,
      remaining: options.limit - 1,
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existingRecord.count >= options.limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existingRecord.resetAt - now) / 1000)
    );

    return {
      success: false,
      limit: options.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  existingRecord.count += 1;

  return {
    success: true,
    limit: options.limit,
    remaining: Math.max(0, options.limit - existingRecord.count),
    retryAfterSeconds: Math.ceil((existingRecord.resetAt - now) / 1000),
  };
}
