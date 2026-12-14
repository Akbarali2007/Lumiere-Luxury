function decodeBase64Url(str) {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '='
  );
  return window.atob(padded);
}

function extractUserIdFromValue(rawValue) {
  if (!rawValue) return '';
  const decoded = decodeURIComponent(rawValue).trim();
  if (!decoded) return '';

  // Direct ID string
  if (/^[a-f\d]{24}$/i.test(decoded) || /^[a-zA-Z0-9_-]{6,}$/.test(decoded)) {
    return decoded;
  }

  // JSON object string (e.g., {"_id":"..."} or {"id":"...","userId":"..."})
  if (decoded.startsWith('{')) {
    try {
      const parsed = JSON.parse(decoded);
      return (
        parsed?._id ||
        parsed?.id ||
        parsed?.userId ||
        parsed?.user?._id ||
        parsed?.user?.id ||
        ''
      );
    } catch {
      return '';
    }
  }

  // JWT token payload (header.payload.signature)
  const parts = decoded.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      return (
        payload?._id ||
        payload?.id ||
        payload?.userId ||
        payload?.sub ||
        ''
      );
    } catch {
      return '';
    }
  }

  return '';
}

export function getUserIdFromCookies() {
  if (typeof document === 'undefined' || !document.cookie) return '';

  const priorityKeys = [
    'userId',
    'user_id',
    'currentUser',
    'user',
    'auth_user',
    'token',
    'authToken',
    'accessToken',
  ];

  const cookieMap = new Map();
  document.cookie.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    cookieMap.set(key, val);
  });

  for (const key of priorityKeys) {
    if (cookieMap.has(key)) {
      const id = extractUserIdFromValue(cookieMap.get(key));
      if (id) return id;
    }
  }

  for (const val of cookieMap.values()) {
    const id = extractUserIdFromValue(val);
    if (id) return id;
  }

  return '';
}