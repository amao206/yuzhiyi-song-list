export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function withBasePath(src) {
  if (!src || typeof src !== 'string') return src;
  if (/^(https?:|data:|blob:)/.test(src)) return src;

  const normalized = src.startsWith('/') ? src : `/${src}`;
  if (BASE_PATH && normalized.startsWith(`${BASE_PATH}/`)) return normalized;
  return `${BASE_PATH}${normalized}`;
}

export function hasStaticApi() {
  return !BASE_PATH;
}
