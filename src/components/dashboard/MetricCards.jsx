'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';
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

function formatMoney(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(num) || 0);
}

export default function MetricCards({ ordersProp, productsProp }) {
  const [loading, setLoading] = useState(!Array.isArray(ordersProp));
  const [orders, setOrders] = useState(Array.isArray(ordersProp) ? ordersProp : []);
  const [products, setProducts] = useState(
    Array.isArray(productsProp) ? productsProp : []
  );

  const loadMetrics = useCallback(async () => {
    if (Array.isArray(ordersProp)) {
      setOrders(ordersProp);
      if (Array.isArray(productsProp)) setProducts(productsProp);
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
    loadMetrics();
  }, [loadMetrics]);

  const activeOrders = orders.filter(
    (o) => String(o?.status || 'Placed').toLowerCase() !== 'cancelled'
  );
  const totalSales = activeOrders.reduce(
    (sum, o) =>
      sum + (Number(o?.totalAmount ?? o?.totalPrice ?? o?.amount ?? 0) || 0),
    0
  );

  const uniqueCustomers = new Set(
    orders
      .map((o) => {
        const u =
          typeof o?.userId === 'object' && o?.userId !== null ? o.userId : null;
        return String(
          u?._id || u?.email || o?.userId || o?.address?.email || ''
        ).trim();
      })
      .filter(Boolean)
  ).size;

  const avgOrderValue =
    activeOrders.length > 0 ? totalSales / activeOrders.length : 0;

  const metrics = [
    {
      title: 'Total Sales',
      value: loading ? '—' : formatMoney(totalSales),
      sub: `${activeOrders.length} active orders`,
      icon: DollarSign,
    },
    {
      title: 'Total Orders',
      value: loading ? '—' : orders.length.toLocaleString(),
      sub: `${orders.length - activeOrders.length} cancelled`,
      icon: ShoppingBag,
    },
    {
      title: 'Total Customers',
      value: loading ? '—' : uniqueCustomers.toLocaleString(),
      sub: 'Distinct buyers',
      icon: Users,
    },
    {
      title: 'Avg. Order Value',
      value: loading ? '—' : formatMoney(avgOrderValue),
      sub: `${products.length} catalog items`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {metrics.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className="bg-white p-5 rounded-2xl border border-[#F3E5E9] shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">
                {item.title}
              </span>
              <div className="w-9 h-9 rounded-xl bg-[#FDE8EE] text-[#E15B88] flex items-center justify-center">
                <Icon size={18} />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-2xl font-bold text-[#1A1A1A]">{item.value}</h3>
              <span className="text-[11px] font-medium text-[#8E8E93] truncate">
                {item.sub}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}