export const STATUS_OPTIONS = [
  'Pending',
  'In Progress',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const STATUS_BADGE_STYLES = {
  Pending: 'bg-[#FFF3E6] text-[#B86A14] border-[#F6D5B0]',
  'In Progress': 'bg-[#FFF9DB] text-[#9A7400] border-[#EFE09A]',
  Shipped: 'bg-[#EBF4FF] text-[#1D5FAD] border-[#C3DCFA]',
  Delivered: 'bg-[#E6F7EE] text-[#157A46] border-[#B7E7CE]',
  Cancelled: 'bg-[#FDECEF] text-[#B91C4A] border-[#F9C6D2]',
};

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

export function normalizeStatus(rawStatus) {
  const s = toSafeString(rawStatus, 'Placed').trim().toLowerCase();
  if (
    s === 'in_progress' ||
    s === 'in progress' ||
    s === 'processing' ||
    s === 'confirmed' ||
    s === 'accepted'
  ) {
    return 'In Progress';
  }
  if (s === 'shipped' || s === 'dispatched' || s === 'out_for_delivery') {
    return 'Shipped';
  }
  if (s === 'delivered' || s === 'completed') {
    return 'Delivered';
  }
  if (s === 'cancelled' || s === 'canceled' || s === 'rejected') {
    return 'Cancelled';
  }
  return 'Pending';
}

export function toBackendStatus(uiStatus) {
  const normalized = normalizeStatus(uiStatus);
  if (normalized === 'Pending') return 'Placed';
  if (normalized === 'In Progress') return 'Processing';
  return normalized;
}

export function getOrderIdDisplay(order) {
  const raw = order?.orderNumber || order?.orderId || order?._id || '';
  const str = toSafeString(raw, '');
  if (!str) return 'ORDER-0000';
  if (str.toUpperCase().startsWith('ORDER-')) return str.toUpperCase();
  return `ORDER-${str.slice(-6).toUpperCase()}`;
}

export function getCustomerInfo(order) {
  const userObj =
    typeof order?.userId === 'object' && order?.userId !== null
      ? order.userId
      : typeof order?.user === 'object' && order?.user !== null
      ? order.user
      : typeof order?.customer === 'object' && order?.customer !== null
      ? order.customer
      : null;

  const addrObj =
    typeof order?.address === 'object' && order?.address !== null
      ? order.address
      : typeof order?.shippingAddress === 'object' &&
        order?.shippingAddress !== null
      ? order.shippingAddress
      : {};

  const name = toSafeString(
    order?.customerName ||
      addrObj?.fullName ||
      userObj?.name ||
      userObj?.fullName ||
      'Guest Customer',
    'Guest Customer'
  );

  const email = toSafeString(
    order?.customerEmail || addrObj?.email || userObj?.email || '',
    ''
  );

  const avatar = toSafeString(
    order?.customerAvatar || userObj?.avatar || userObj?.image || '',
    ''
  );

  const country = toSafeString(
    addrObj?.city ||
      addrObj?.country ||
      order?.country ||
      order?.shipping?.country ||
      'Other',
    'Other'
  );

  return { name, email, avatar, country };
}

export function formatAddressText(order) {
  const addr = order?.address ?? order?.shippingAddress;
  if (!addr) return 'Not provided';
  if (typeof addr === 'string') return addr.trim() || 'Not provided';
  if (typeof addr === 'object') {
    const line = toSafeString(
      addr.addressLine || addr.street || addr.address || '',
      ''
    ).trim();
    const city = toSafeString(addr.city || '', '').trim();
    const state = toSafeString(addr.state || '', '').trim();
    const pincode = toSafeString(addr.pincode || addr.zip || '', '').trim();
    const full = [line, city, state, pincode].filter(Boolean).join(', ');
    return full || 'Not provided';
  }
  return toSafeString(addr, 'Not provided');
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