'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  RefreshCw,
  X,
  Package,
} from 'lucide-react';
import API from '@/services/api';
import {
  toSafeString,
  formatCurrency,
  formatCompactCurrency,
  extractArray,
  computeAnalyticsFromLiveData,
} from '@/components/dashboard/analytics/analyticsHelpers';

const STATUS_COLORS = {
  Placed: '#D97706',
  Processing: '#D82B6A',
  Shipped: '#2563EB',
  Delivered: '#059669',
  Cancelled: '#B91C4A',
};

export default function AnalyticsDashboardClient() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAnalyticsData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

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
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Analytics data load karne mein masla aaya.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);

  const analytics = useMemo(
    () => computeAnalyticsFromLiveData(orders, products),
    [orders, products]
  );

  const kpiCards = [
    {
      label: 'Net Revenue',
      value: formatCompactCurrency(analytics.grossRevenue),
      sub: `${analytics.activeOrdersCount} active orders`,
      icon: DollarSign,
      iconBg: 'bg-[#FFF0F5] text-[#D82B6A]',
    },
    {
      label: 'Total Orders',
      value: analytics.totalOrders.toLocaleString(),
      sub: `${analytics.fulfillmentRate}% delivered rate`,
      icon: ShoppingBag,
      iconBg: 'bg-[#EEF6FF] text-[#2563EB]',
    },
    {
      label: 'Customers',
      value: analytics.uniqueCustomers.toLocaleString(),
      sub: 'Distinct order accounts',
      icon: Users,
      iconBg: 'bg-[#ECFDF5] text-[#059669]',
    },
    {
      label: 'Avg. Order Value',
      value: formatCurrency(analytics.avgOrderValue),
      sub: `${analytics.totalProducts} catalog items`,
      icon: TrendingUp,
      iconBg: 'bg-[#FFF5EB] text-[#D97706]',
    },
  ];

  return (
    <div
      data-segment="dashboard-analytics"
      className="min-h-screen bg-[#FDF6F8] text-[#1E1E24] p-4 sm:p-1 space-y-4"
    >
      
      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center justify-between">
          <span>{toSafeString(errorMsg)}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-red-500 hover:text-red-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const IconComp = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <IconComp size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#6C6568] truncate">
                  {card.label}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-[#1E1E24] leading-tight mt-0.5">
                  {loading ? '—' : card.value}
                </p>
                <p className="text-[11px] text-[#8D8488] truncate mt-0.5">
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Monthly Revenue Trend (Last 6 Months) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1E1E24]">
                Revenue Trend (Last 6 Months)
              </h2>
              <p className="text-xs text-[#787074]">
                Non-cancelled orders se calculated monthly revenue
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-xs text-[#787074] py-12 text-center">
              Calculating live metrics...
            </p>
          ) : (
            <div className="h-52 flex items-end justify-around gap-3 pt-6 pb-2 px-2 border-b border-[#F2E5EA]">
              {analytics.monthlySeries.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col items-center flex-1 h-full justify-end min-w-0"
                >
                  <span className="text-[11px] font-semibold text-[#3A3537] mb-1 truncate max-w-full">
                    {formatCompactCurrency(item.revenue)}
                  </span>
                  <div
                    style={{ height: `${item.heightPercent}%` }}
                    title={`${item.label}: ${formatCurrency(item.revenue)} (${item.orders} orders)`}
                    className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-[#B73262] to-[#E15B88] transition-all"
                  />
                  <span className="text-[11px] font-medium text-[#5E575A] mt-2">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] p-5 space-y-4">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1E1E24]">
              Order Status Breakdown
            </h2>
            <p className="text-xs text-[#787074]">
              Current workflow distribution across all orders
            </p>
          </div>

          {loading ? (
            <p className="text-xs text-[#787074] py-12 text-center">
              Loading status breakdown...
            </p>
          ) : analytics.totalOrders === 0 ? (
            <p className="text-xs text-[#787074] py-10 text-center">
              Abhi koi order record available nahi hai.
            </p>
          ) : (
            <div className="space-y-3.5">
              {analytics.statusBreakdown.map((row) => {
                const color = STATUS_COLORS[row.status] || '#D82B6A';
                return (
                  <div key={row.status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-[#2A2527]">
                        <span
                          style={{ backgroundColor: color }}
                          className="w-2.5 h-2.5 rounded-full inline-block"
                        />
                        {row.status}
                      </span>
                      <span className="text-[#5E575A] font-semibold">
                        {row.percent}% ({row.count})
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#F6ECF0] overflow-hidden">
                      <div
                        style={{
                          width: `${row.percent}%`,
                          backgroundColor: color,
                        }}
                        className="h-full rounded-full transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Performing Products from Live Orders */}
      <div className="bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#F4EAEE] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1E1E24]">
              Top Ordered Products
            </h2>
            <p className="text-xs text-[#787074] mt-0.5">
              Order items se calculated revenue aur units sold
            </p>
          </div>
          <Package size={18} className="text-[#D82B6A]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F4EAEE] bg-[#FFFAFC] text-xs font-semibold text-[#575053]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Units Ordered</th>
                <th className="py-3 px-4 text-right">Generated Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6ECEF] text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-[#787074]">
                    Loading product performance...
                  </td>
                </tr>
              ) : analytics.topProducts.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-[#787074]">
                    Abhi kisi product ka order data nahi hai.
                  </td>
                </tr>
              ) : (
                analytics.topProducts.map((prod) => (
                  <tr key={prod.title} className="hover:bg-[#FFF9FB]">
                    <td className="py-3 px-4 font-medium text-[#1E1E24]">
                      {prod.title}
                    </td>
                    <td className="py-3 px-4 text-[#4C4548]">
                      {prod.unitsSold}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E1E24]">
                      {formatCurrency(prod.revenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}