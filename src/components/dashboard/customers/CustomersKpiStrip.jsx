'use client';

import React from 'react';
import {
  Users,
  UserCheck,
  ShoppingBag,
  DollarSign,
  Filter,
  RefreshCw,
} from 'lucide-react';

export default function CustomersKpiStrip({
  stats,
  loading,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
}) {
  const cards = [
    {
      label: 'Total Customers',
      value: stats.total.toLocaleString(),
      sub: 'Registered & active shoppers',
      icon: Users,
      iconBg: 'bg-[#FFF0F5] text-[#D82B6A]',
    },
    {
      label: 'Active Accounts',
      value: stats.active.toLocaleString(),
      sub: 'Verified status',
      icon: UserCheck,
      iconBg: 'bg-[#ECFDF5] text-[#059669]',
    },
    {
      label: 'Repeat Buyers',
      value: stats.repeatBuyers.toLocaleString(),
      sub: '2+ orders placed',
      icon: ShoppingBag,
      iconBg: 'bg-[#EEF6FF] text-[#2563EB]',
    },
    {
      label: 'Customer Revenue',
      value: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(stats.totalRevenue),
      sub: 'Lifetime order value',
      icon: DollarSign,
      iconBg: 'bg-[#FFF5EB] text-[#D97706]',
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
      <div className="xl:col-span-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => {
          const IconComp = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] flex items-center gap-3.5"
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

      <div className="xl:col-span-2 flex flex-col justify-between gap-2">
        <button
          type="button"
          onClick={onRefresh}
          style={{
            background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
          }}
          className="w-full rounded-xl px-4 py-2.5 text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={14} />
          <span>Refresh List</span>
        </button>

        <div className="flex items-center gap-1.5 bg-white border border-[#EADCE1] rounded-xl px-3 py-2 text-xs text-[#3A3537]">
          <Filter size={13} className="text-[#8E8589] shrink-0" />
          <select
            aria-label="Filter customers"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="w-full bg-transparent text-xs font-medium text-[#3A3537] focus:outline-none cursor-pointer"
          >
            <option value="All">All Customers</option>
            <option value="Active">Active Only</option>
            <option value="Repeat">Repeat Buyers</option>
          </select>
        </div>
      </div>
    </div>
  );
}