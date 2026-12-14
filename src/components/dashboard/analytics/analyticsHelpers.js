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

export function formatCurrency(val) {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatCompactCurrency(val) {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function normalizeOrderStatus(rawStatus) {
  const s = toSafeString(rawStatus, 'Placed').trim().toLowerCase();
  if (
    s === 'in_progress' ||
    s === 'in progress' ||
    s === 'processing' ||
    s === 'confirmed' ||
    s === 'accepted'
  ) {
    return 'Processing';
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
  return 'Placed';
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

export function computeAnalyticsFromLiveData(orders = [], products = []) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeProducts = Array.isArray(products) ? products : [];

  let grossRevenue = 0;
  let activeOrdersCount = 0;
  let cancelledCount = 0;
  let deliveredCount = 0;

  const customerKeys = new Set();
  const statusCounts = {
    Placed: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };

  // Last 6 months buckets
  const now = new Date();
  const monthBuckets = [];
  const bucketMap = new Map();

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const entry = { key, label, revenue: 0, orders: 0 };
    monthBuckets.push(entry);
    bucketMap.set(key, entry);
  }

  const productSalesMap = new Map();

  for (const order of safeOrders) {
    const status = normalizeOrderStatus(order?.status);
    statusCounts[status] = (statusCounts[status] || 0) + 1;

    const amount =
      Number(order?.totalAmount ?? order?.totalPrice ?? order?.amount ?? 0) || 0;

    if (status !== 'Cancelled') {
      grossRevenue += amount;
      activeOrdersCount += 1;
    } else {
      cancelledCount += 1;
    }

    if (status === 'Delivered') {
      deliveredCount += 1;
    }

    const userObj =
      typeof order?.userId === 'object' && order?.userId !== null
        ? order.userId
        : null;
    const custKey = toSafeString(
      userObj?._id ||
        userObj?.email ||
        order?.userId ||
        order?.address?.email ||
        order?.address?.fullName ||
        ''
    ).trim();
    if (custKey) customerKeys.add(custKey);

    const created = order?.createdAt ? new Date(order.createdAt) : null;
    if (created && !Number.isNaN(created.getTime())) {
      const mKey = `${created.getFullYear()}-${created.getMonth()}`;
      const bucket = bucketMap.get(mKey);
      if (bucket && status !== 'Cancelled') {
        bucket.revenue += amount;
        bucket.orders += 1;
      }
    }

    if (Array.isArray(order?.items)) {
      for (const item of order.items) {
        const title = toSafeString(
          item?.title ||
            item?.name ||
            item?.product?.title ||
            item?.product?.name,
          'Product'
        ).trim();
        const qty = Number(item?.quantity ?? 1) || 1;
        const lineRevenue =
          status !== 'Cancelled' ? (Number(item?.price ?? 0) || 0) * qty : 0;

        const prev = productSalesMap.get(title || 'Product') || {
          title: title || 'Product',
          unitsSold: 0,
          revenue: 0,
        };
        prev.unitsSold += qty;
        prev.revenue += lineRevenue;
        productSalesMap.set(title || 'Product', prev);
      }
    }
  }

  const maxMonthRevenue = Math.max(
    1,
    ...monthBuckets.map((m) => Number(m.revenue || 0))
  );

  const monthlySeries = monthBuckets.map((m) => ({
    ...m,
    heightPercent:
      m.revenue > 0 ? Math.max(8, Math.round((m.revenue / maxMonthRevenue) * 100)) : 2,
  }));

  const totalOrderRecords = safeOrders.length;
  const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
    percent:
      totalOrderRecords > 0 ? Math.round((count / totalOrderRecords) * 100) : 0,
  }));

  const topProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold)
    .slice(0, 5);

  const avgOrderValue =
    activeOrdersCount > 0 ? grossRevenue / activeOrdersCount : 0;

  const fulfillmentRate =
    totalOrderRecords > 0
      ? Math.round((deliveredCount / totalOrderRecords) * 100)
      : 0;

  return {
    grossRevenue,
    totalOrders: totalOrderRecords,
    activeOrdersCount,
    cancelledCount,
    uniqueCustomers: customerKeys.size,
    totalProducts: safeProducts.length,
    avgOrderValue,
    fulfillmentRate,
    monthlySeries,
    statusBreakdown,
    topProducts,
  };
}