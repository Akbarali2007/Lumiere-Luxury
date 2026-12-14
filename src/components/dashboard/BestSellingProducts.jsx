'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import API from '@/services/api';

function extractArray(res, keys = []) {
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

function getProductImage(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    const first = product.images[0];
    return typeof first === 'string' ? first : first?.url || '';
  }
  if (typeof product?.image === 'string') return product.image;
  return product?.image?.url || '';
}

export default function BestSellingProducts({
  ordersProp,
  productsProp,
  limit = 4,
}) {
  const [orders, setOrders] = useState(Array.isArray(ordersProp) ? ordersProp : []);
  const [products, setProducts] = useState(
    Array.isArray(productsProp) ? productsProp : []
  );
  const [loading, setLoading] = useState(
    !Array.isArray(ordersProp) || !Array.isArray(productsProp)
  );

  const loadData = useCallback(async () => {
    if (Array.isArray(ordersProp) && Array.isArray(productsProp)) {
      setOrders(ordersProp);
      setProducts(productsProp);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [ordersRes, productsRes] = await Promise.all([
        API.get('/orders', { withCredentials: true, skipAuthToast: true }).catch(
          () => null
        ),
        API.get('/products', {
          withCredentials: true,
          skipAuthToast: true,
        }).catch(() => null),
      ]);
      setOrders(extractArray(ordersRes, ['orders', 'items']));
      setProducts(extractArray(productsRes, ['products', 'items']));
    } finally {
      setLoading(false);
    }
  }, [ordersProp, productsProp]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const topItems = useMemo(() => {
    const productImageMap = new Map();
    for (const p of products) {
      const title = String(p?.title || p?.name || '').trim().toLowerCase();
      const img = getProductImage(p);
      if (title && img && !productImageMap.has(title)) {
        productImageMap.set(title, img);
      }
    }

    const soldMap = new Map();
    for (const order of orders) {
      if (String(order?.status || '').toLowerCase() === 'cancelled') continue;
      if (!Array.isArray(order?.items)) continue;

      for (const item of order.items) {
        const title = String(
          item?.title || item?.name || item?.product?.title || ''
        ).trim();
        if (!title) continue;

        const qty = Number(item?.quantity ?? 1) || 1;
        const key = title.toLowerCase();
        const itemImg =
          getProductImage(item) ||
          getProductImage(item?.product) ||
          productImageMap.get(key) ||
          '';

        const prev = soldMap.get(key) || {
          id: String(item?.product?._id || item?.productId || key),
          title,
          sold: 0,
          image: itemImg,
        };
        prev.sold += qty;
        if (!prev.image && itemImg) prev.image = itemImg;
        soldMap.set(key, prev);
      }
    }

    const sortedFromOrders = Array.from(soldMap.values()).sort(
      (a, b) => b.sold - a.sold
    );

    if (sortedFromOrders.length > 0) {
      return sortedFromOrders.slice(0, limit);
    }

    // Fallback to live products from catalog when no order items exist yet
    return products.slice(0, limit).map((p, idx) => {
      const title = String(p?.title || p?.name || 'Product').trim();
      return {
        id: String(p?._id || p?.id || idx),
        title,
        sold: 0,
        image: getProductImage(p),
      };
    });
  }, [orders, products, limit]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#F3E5E9] shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-[#1A1A1A]">
          Best Selling Products
        </h3>
        <Link
          href="/dashboard/products"
          className="text-xs font-semibold text-[#E15B88] hover:underline"
        >
          View All
        </Link>
      </div>

      {loading ? (
        <p className="text-xs text-[#8E8E93] py-8 text-center">
          Loading products...
        </p>
      ) : topItems.length === 0 ? (
        <p className="text-xs text-[#8E8E93] py-8 text-center">
          No products available yet.
        </p>
      ) : (
        <div className="space-y-4">
          {topItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-[#FAF8F9] border border-[#EBE1E5] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <span className="text-xs font-bold text-[#B73262]">
                      {item.title.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#1A1A1A] truncate">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#8E8E93]">{item.sold} sold</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}