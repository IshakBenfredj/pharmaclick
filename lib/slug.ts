export function createSlug(text: string, fallbackPrefix: string = 'item'): string {
  if (!text || typeof text !== 'string') {
    return `${fallbackPrefix}-${Date.now()}`;
  }

  // Strip Arabic diacritics while preserving Unicode letters and numbers
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function safeDecodeSlug(slug: string): string {
  if (!slug || typeof slug !== 'string') return '';
  try {
    return decodeURIComponent(slug).trim();
  } catch {
    return slug.trim();
  }
}

