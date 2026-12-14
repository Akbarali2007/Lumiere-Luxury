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

export function formatAmount(val) {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatCustomerAddress(customer) {
  const raw =
    customer?.address ||
    customer?.shippingAddress ||
    (Array.isArray(customer?.addresses) ? customer.addresses[0] : null);

  if (!raw) return 'Not provided';
  if (typeof raw === 'string') return raw.trim() || 'Not provided';
  if (typeof raw === 'object') {
    const parts = [
      toSafeString(raw.addressLine || raw.street || raw.address || '').trim(),
      toSafeString(raw.city || '').trim(),
      toSafeString(raw.state || '').trim(),
      toSafeString(raw.pincode || raw.zip || '').trim(),
    ].filter(Boolean);
    return parts.join(', ') || 'Not provided';
  }
  return toSafeString(raw, 'Not provided');
}

export function normalizeCustomer(raw, orderSummary = null) {
  const userObj =
    typeof raw?.userId === 'object' && raw?.userId !== null
      ? raw.userId
      : typeof raw?.user === 'object' && raw?.user !== null
      ? raw.user
      : raw || {};

  const id = toSafeString(
    userObj?._id || userObj?.id || raw?._id || raw?.id || ''
  );

  const name = toSafeString(
    userObj?.name ||
      userObj?.fullName ||
      raw?.customerName ||
      raw?.address?.fullName ||
      'Guest Customer',
    'Guest Customer'
  ).trim();

  const email = toSafeString(
    userObj?.email || raw?.customerEmail || raw?.address?.email || '',
    ''
  ).trim();

  const phone = toSafeString(
    userObj?.phone ||
      raw?.phone ||
      raw?.address?.phone ||
      raw?.shippingAddress?.phone ||
      '',
    ''
  ).trim();

  const avatar = toSafeString(
    userObj?.avatar || userObj?.image || raw?.customerAvatar || '',
    ''
  ).trim();

  const role = toSafeString(userObj?.role || raw?.role || 'customer', 'customer')
    .trim()
    .toLowerCase();

  const isActive =
    typeof userObj?.isActive === 'boolean'
      ? userObj.isActive
      : typeof raw?.isActive === 'boolean'
      ? raw.isActive
      : toSafeString(userObj?.status || raw?.status || 'active').toLowerCase() !==
        'inactive';

  const ordersCount = Number(
    orderSummary?.ordersCount ??
      raw?.ordersCount ??
      raw?.totalOrders ??
      (Array.isArray(raw?.orders) ? raw.orders.length : 0)
  ) || 0;

  const totalSpent = Number(
    orderSummary?.totalSpent ?? raw?.totalSpent ?? raw?.spent ?? 0
  ) || 0;

  const joinedAt =
    userObj?.createdAt ||
    userObj?.joinedAt ||
    raw?.createdAt ||
    orderSummary?.lastOrderDate ||
    null;

  return {
    id,
    name: name || 'Guest Customer',
    email,
    phone,
    avatar,
    role,
    isActive,
    ordersCount,
    totalSpent,
    joinedAt,
    addressText: formatCustomerAddress(raw),
  };
}