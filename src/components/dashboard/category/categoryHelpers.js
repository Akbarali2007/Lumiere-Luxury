export function toSafeString(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  if (
    typeof val === 'string' ||
    typeof val === 'number' ||
    typeof val === 'boolean'
  ) {
    return String(val);
  }
  if (typeof val === 'object') {
    if (typeof val.message === 'string') return val.message;
    try {
      return JSON.stringify(val);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function slugifyCategory(text) {
  return toSafeString(text, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractArray(res, keys = []) {
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return toSafeString(dateValue, '—');
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function normalizeCategory(raw, products = []) {
  const name = toSafeString(
    raw?.name || raw?.title || raw?.category || '',
    'Untitled Category'
  ).trim();

  const id = toSafeString(raw?._id || raw?.id || slugifyCategory(name));
  const slug = toSafeString(raw?.slug || slugifyCategory(name));
  const audience = toSafeString(raw?.audience || raw?.department || 'All', 'All');
  const description = toSafeString(raw?.description || '', '');
  const image = toSafeString(
    raw?.image?.url || raw?.image || raw?.thumbnail || '',
    ''
  );

  const isActive =
    typeof raw?.isActive === 'boolean'
      ? raw.isActive
      : toSafeString(raw?.status || 'active').toLowerCase() !== 'inactive';

  const productCount = Array.isArray(products)
    ? products.filter((p) => {
        const pCat =
          typeof p?.category === 'object' && p?.category !== null
            ? toSafeString(p.category.name || p.category.title || '')
            : toSafeString(p?.category || '');
        return pCat.trim().toLowerCase() === name.toLowerCase();
      }).length
    : Number(raw?.productCount ?? 0) || 0;

  return {
    id,
    name,
    slug,
    audience,
    description,
    image,
    isActive,
    productCount,
    createdAt: raw?.createdAt || null,
  };
}