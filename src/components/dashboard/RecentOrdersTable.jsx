'use client';

import React, { useState, useEffect, useCallback } from 'react';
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

function normalizeStatus(raw) {
  const s = String(raw || 'Placed').trim().toLowerCase();
  if (s === 'processing' || s === 'in_progress' || s === 'confirmed') {
    return 'Processing';
  }
  if (s === 'shipped' || s === 'dispatched') return 'Shipped';
  if (s === 'delivered' || s === 'completed') return 'Delivered';
  if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
  return 'Placed';
}

const STATUS_BADGE = {
  Placed: 'bg-amber-50 text-amber-700',
  Processing: 'bg-purple-50 text-purple-600',
  Shipped: 'bg-blue-50 text-blue-600',
  Delivered: 'bg-emerald-50 text-emerald-600',
  Cancelled: 'bg-rose-50 text-rose-600',
};

function formatDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function formatAmount(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(val) || 0);
}

export default function RecentOrdersTable({ ordersProp, limit = 5 }) {
  const [orders, setOrders] = useState(Array.isArray(ordersProp) ? ordersProp : []);
  const [loading, setLoading] = useState(!Array.isArray(ordersProp));
  const [statusFilter, setStatusFilter] = useState('All');

  const loadOrders = useCallback(async () => {
    if (Array.isArray(ordersProp)) {
      setOrders(ordersProp);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await API.get('/orders', {
        withCredentials: true,
        skipAuthToast: true,
      });
      setOrders(extractArray(res, ['orders', 'items']));
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [ordersProp]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const rows = orders
    .map((o) => {
      const userObj =
        typeof o?.userId === 'object' && o?.userId !== null ? o.userId : null;
      const customerName = String(
        userObj?.name ||
          userObj?.fullName ||
          o?.address?.fullName ||
          o?.customerName ||
          'Customer'
      ).trim();
      const status = normalizeStatus(o?.status);
      const idText = String(o?.orderNumber || o?._id || o?.id || '').slice(-6);
      const amount =
        Number(o?.totalAmount ?? o?.totalPrice ?? o?.amount ?? 0) || 0;

      return {
        key: String(o?._id || o?.id || idText),
        orderCode: idText ? `#${idText.toUpperCase()}` : '—',
        customerName: customerName || 'Customer',
        dateText: formatDate(o?.createdAt),
        status,
        amountText: formatAmount(amount),
      };
    })
    .filter((item) => statusFilter === 'All' || item.status === statusFilter)
    .slice(0, limit);

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#F3E5E9] shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-bold text-[#1A1A1A]">Recent Orders</h3>
        <select
          aria-label="Filter by order status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs text-[#666] bg-[#FAF8F9] border border-[#EBE1E5] px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer"
        >
          <option value="All">All Statuses</option>
          <option value="Placed">Placed</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#F3E5E9] text-[11px] uppercase tracking-wider text-[#8E8E93]">
              <th className="pb-3 font-semibold">Order ID</th>
              <th className="pb-3 font-semibold">Customer</th>
              <th className="pb-3 font-semibold">Date</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F9F3F5] text-xs font-medium text-[#333]">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#8E8E93]">
                  Loading recent orders...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#8E8E93]">
                  No orders found.
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr key={item.key}>
                  <td className="py-3.5 text-[#E15B88] font-semibold">
                    {item.orderCode}
                  </td>
                  <td className="py-3.5">{item.customerName}</td>
                  <td className="py-3.5 text-[#8E8E93]">{item.dateText}</td>
                  <td className="py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-bold">
                    {item.amountText}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}