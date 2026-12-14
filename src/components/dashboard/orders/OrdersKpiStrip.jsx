'use client';

import React, { useState } from 'react';
import {
  Filter,
  ChevronDown,
  PackageCheck,
  Clock,
  RefreshCw,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { STATUS_OPTIONS } from './ordersHelpers';

export default function OrdersKpiStrip({
  stats,
  loading,
  selectedCount,
  statusFilter,
  onSelectFilter,
  onBulkStatusUpdate,
}) {
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [bulkMenuOpen, setBulkMenuOpen] = useState(false);

  const kpiCards = [
    {
      label: 'Total Orders',
      value: stats.total.toLocaleString(),
      icon: PackageCheck,
      iconBg: 'bg-[#FFF0F5] text-[#D82B6A]',
      sub: 'Live database orders',
    },
    {
      label: 'Pending',
      value: stats.pending.toLocaleString(),
      icon: Clock,
      iconBg: 'bg-[#FFF5EB] text-[#D97706]',
      sub: 'Awaiting confirmation',
    },
    {
      label: 'In Progress',
      value: stats.inProgress.toLocaleString(),
      icon: RefreshCw,
      iconBg: 'bg-[#FFFBE6] text-[#B45309]',
      sub: 'Accepted by admin',
    },
    {
      label: 'Shipped',
      value: stats.shipped.toLocaleString(),
      icon: Truck,
      iconBg: 'bg-[#EEF6FF] text-[#2563EB]',
      sub: 'In transit',
    },
    {
      label: 'Delivered',
      value: stats.delivered.toLocaleString(),
      icon: CheckCircle2,
      iconBg: 'bg-[#ECFDF5] text-[#059669]',
      sub: 'Completed orders',
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
      <div className="xl:col-span-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpiCards.map((card) => {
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

      {/* Right Controls: + Bulk Action & Filters */}
      <div className="xl:col-span-2 flex flex-col justify-between gap-2.5 relative">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setBulkMenuOpen((prev) => !prev);
              setFilterDropdownOpen(false);
            }}
            style={{
              background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
            }}
            className="w-full rounded-xl px-4 py-3 text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>
              + Bulk Action{selectedCount > 0 ? ` (${selectedCount})` : ''}
            </span>
            <ChevronDown size={15} />
          </button>

          {bulkMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl border border-[#EFE3E7] shadow-lg py-1.5 z-30">
              <button
                type="button"
                onClick={() => {
                  setBulkMenuOpen(false);
                  onBulkStatusUpdate('In Progress');
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1E1E24] hover:bg-[#FDF4F7] cursor-pointer"
              >
                Accept / Mark In Progress
              </button>
              <button
                type="button"
                onClick={() => {
                  setBulkMenuOpen(false);
                  onBulkStatusUpdate('Shipped');
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1E1E24] hover:bg-[#FDF4F7] cursor-pointer"
              >
                Mark as Shipped
              </button>
              <button
                type="button"
                onClick={() => {
                  setBulkMenuOpen(false);
                  onBulkStatusUpdate('Delivered');
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#059669] hover:bg-[#FDF4F7] cursor-pointer"
              >
                Mark as Delivered
              </button>
              <button
                type="button"
                onClick={() => {
                  setBulkMenuOpen(false);
                  onBulkStatusUpdate('Cancelled');
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#B91C4A] hover:bg-[#FDF4F7] cursor-pointer"
              >
                Cancel Selected Orders
              </button>
            </div>
          )}
        </div>

        <div className="relative flex justify-end">
          <button
            type="button"
            onClick={() => {
              setFilterDropdownOpen((prev) => !prev);
              setBulkMenuOpen(false);
            }}
            className="w-full sm:w-auto rounded-xl bg-white border border-[#EADCE1] px-3.5 py-2 text-xs font-medium text-[#3A3537] hover:bg-[#FAF3F5] flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Filter size={13} />
              <span>{statusFilter === 'All' ? 'Filters' : statusFilter}</span>
            </span>
            <ChevronDown size={13} />
          </button>

          {filterDropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-[#EFE3E7] shadow-lg py-1.5 z-30">
              {['All', ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    onSelectFilter(st);
                    setFilterDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-1.5 text-xs cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#FCEEF3] text-[#B73262] font-semibold'
                      : 'text-[#3A3537] hover:bg-[#FAF3F5]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}