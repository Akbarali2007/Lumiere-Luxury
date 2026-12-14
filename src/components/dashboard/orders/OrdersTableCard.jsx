'use client';

import React from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  Check,
  XCircle,
  Loader2,
} from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  normalizeStatus,
  getOrderIdDisplay,
  getCustomerInfo,
  formatDate,
  formatAmount,
  toSafeString,
} from './ordersHelpers';

export default function OrdersTableCard({
  loading,
  searchQuery,
  onSearchChange,
  paginatedOrders,
  totalFilteredCount,
  selectedIds,
  onToggleSelectRow,
  onToggleSelectAllPage,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  updatingId,
  deletingId,
  onQuickStatus,
  onOpenOrder,
  onDeleteOrder,
}) {
  const startIdx =
    totalFilteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalFilteredCount);

  return (
    <div className="lg:col-span-9 bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-[#F4EAEE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1E1E24]">
          Orders List &amp; Management
        </h2>

        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8589]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by Order ID or Customer Name"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E7D8DE] bg-[#FFFDFD] text-xs sm:text-sm text-[#1E1E24] placeholder-[#9A9195] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#F4EAEE] bg-[#FFFAFC] text-xs font-semibold text-[#575053]">
              <th className="py-3.5 pl-4 pr-2 w-10">
                <input
                  type="checkbox"
                  aria-label="Select all orders on page"
                  checked={
                    paginatedOrders.length > 0 &&
                    paginatedOrders.every((o) =>
                      selectedIds.includes(toSafeString(o?._id || o?.id || ''))
                    )
                  }
                  onChange={onToggleSelectAllPage}
                  className="rounded border-[#D8C6CD] accent-[#D82B6A] cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-3">Order ID</th>
              <th className="py-3.5 px-3">Customer Name</th>
              <th className="py-3.5 px-3">Date</th>
              <th className="py-3.5 px-3">Amount</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3">Payment Method</th>
              <th className="py-3.5 px-3">Shipping</th>
              <th className="py-3.5 pl-3 pr-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F6ECEF] text-xs sm:text-sm">
            {loading ? (
              <tr>
                <td colSpan={9} className="py-14 text-center text-[#787074]">
                  <div className="inline-flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin text-[#D82B6A]" />
                    <span>Loading orders from server...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-14 text-center text-[#787074]">
                  Koi order nahi mila.
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order) => {
                const orderId = toSafeString(order?._id || order?.id || '');
                const status = normalizeStatus(order?.status);
                const badgeClass =
                  STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.Pending;
                const { name, avatar } = getCustomerInfo(order);
                const totalAmount =
                  order?.totalAmount ?? order?.totalPrice ?? order?.amount ?? 0;
                const paymentMethod = toSafeString(
                  order?.paymentMethod ||
                    order?.payment?.method ||
                    'Cash on Delivery',
                  'Cash on Delivery'
                );
                const shippingMethod = toSafeString(
                  order?.shippingMethod ||
                    order?.shipping?.method ||
                    'Standard',
                  'Standard'
                );
                const isRowBusy =
                  updatingId === orderId || deletingId === orderId;

                return (
                  <tr
                    key={orderId || getOrderIdDisplay(order)}
                    className="hover:bg-[#FFF9FB] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2">
                      <input
                        type="checkbox"
                        aria-label={`Select ${getOrderIdDisplay(order)}`}
                        checked={selectedIds.includes(orderId)}
                        onChange={() => onToggleSelectRow(orderId)}
                        className="rounded border-[#D8C6CD] accent-[#D82B6A] cursor-pointer"
                      />
                    </td>

                    <td className="py-3.5 px-3 font-medium text-[#2A2527] whitespace-nowrap">
                      {getOrderIdDisplay(order)}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={name}
                            className="w-7 h-7 rounded-full object-cover border border-[#EAD8DF]"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#FCE8F0] text-[#B73262] font-semibold text-xs flex items-center justify-center shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="font-medium text-[#1E1E24]">{name}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-[#5E575A] whitespace-nowrap">
                      {formatDate(order?.createdAt || order?.date)}
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-[#1E1E24] whitespace-nowrap">
                      {formatAmount(totalAmount)}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${badgeClass}`}
                      >
                        {status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-[#4C4548] whitespace-nowrap">
                      {paymentMethod}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="leading-snug">
                        <p className="text-[#2A2527] font-medium">
                          {shippingMethod}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenOrder(order)}
                          className="text-[11px] text-[#6B7280] hover:text-[#D82B6A] underline cursor-pointer"
                        >
                          (view tracking)
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {status === 'Pending' && (
                          <button
                            type="button"
                            disabled={isRowBusy}
                            title="Accept / Confirm Order"
                            onClick={() => onQuickStatus(orderId, 'In Progress')}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <Check size={15} />
                          </button>
                        )}

                        {status !== 'Cancelled' && status !== 'Delivered' && (
                          <button
                            type="button"
                            disabled={isRowBusy}
                            title="Cancel Order"
                            onClick={() => onQuickStatus(orderId, 'Cancelled')}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <XCircle size={15} />
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isRowBusy}
                          title="View & Manage Order"
                          onClick={() => onOpenOrder(order)}
                          className="p-1.5 rounded-lg text-[#686064] hover:bg-[#F7ECF1] hover:text-[#B73262] transition-colors cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          title="Edit Status / Tracking"
                          onClick={() => onOpenOrder(order)}
                          className="p-1.5 rounded-lg text-[#686064] hover:bg-[#F7ECF1] hover:text-[#B73262] transition-colors cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          disabled={isRowBusy}
                          title="Delete Order"
                          onClick={() => onDeleteOrder(orderId)}
                          className="p-1.5 rounded-lg text-[#B91C4A] hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-[#F4EAEE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5E575A]">
        <span>
          {startIdx}-{endIdx} of {totalFilteredCount} Orders
        </span>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="p-1.5 rounded-lg border border-[#E8DADF] hover:bg-[#FAF2F5] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(0, 5)
            .map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`min-w-[28px] h-7 px-2 rounded-lg font-medium cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-[#2A2736] text-white'
                    : 'hover:bg-[#FAF2F5] text-[#4A4447]'
                }`}
              >
                {pageNum}
              </button>
            ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            className="p-1.5 rounded-lg border border-[#E8DADF] hover:bg-[#FAF2F5] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}