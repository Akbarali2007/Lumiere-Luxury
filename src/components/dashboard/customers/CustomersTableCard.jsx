'use client';

import React from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Phone,
  Loader2,
} from 'lucide-react';
import { formatDate, formatAmount } from './customersHelpers';

export default function CustomersTableCard({
  loading,
  searchQuery,
  onSearchChange,
  paginatedCustomers,
  totalFilteredCount,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onSelectCustomer,
}) {
  const startIdx =
    totalFilteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalFilteredCount);

  return (
    <div className="bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-[#F4EAEE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1E1E24]">
            Customers Directory
          </h2>
          <p className="text-xs text-[#787074] mt-0.5">
            Customer profiles, orders aur lifetime spend dekhein
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8589]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email or phone"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E7D8DE] bg-[#FFFDFD] text-xs sm:text-sm text-[#1E1E24] placeholder-[#9A9195] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#F4EAEE] bg-[#FFFAFC] text-xs font-semibold text-[#575053]">
              <th className="py-3.5 pl-4 pr-3">Customer</th>
              <th className="py-3.5 px-3">Contact</th>
              <th className="py-3.5 px-3">Orders</th>
              <th className="py-3.5 px-3">Total Spent</th>
              <th className="py-3.5 px-3">Joined</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 pl-3 pr-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F6ECEF] text-xs sm:text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-14 text-center text-[#787074]">
                  <div className="inline-flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin text-[#D82B6A]" />
                    <span>Loading customers...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedCustomers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 text-center text-[#787074]">
                  Koi customer nahi mila.
                </td>
              </tr>
            ) : (
              paginatedCustomers.map((customer, index) => (
                <tr
                  key={customer.id || `${customer.email}-${index}`}
                  className="hover:bg-[#FFF9FB] transition-colors"
                >
                  <td className="py-3.5 pl-4 pr-3 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      {customer.avatar ? (
                        <img
                          src={customer.avatar}
                          alt={customer.name}
                          className="w-8 h-8 rounded-full object-cover border border-[#EAD8DF]"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#FCE8F0] text-[#B73262] font-semibold text-xs flex items-center justify-center shrink-0">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-[#1E1E24]">
                          {customer.name}
                        </p>
                        <p className="text-[11px] text-[#8A8286] capitalize">
                          {customer.role}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="space-y-0.5 text-xs text-[#4C4548]">
                      {customer.email && (
                        <p className="inline-flex items-center gap-1.5">
                          <Mail size={12} className="text-[#8E8589]" />
                          <span>{customer.email}</span>
                        </p>
                      )}
                      {customer.phone && (
                        <p className="flex items-center gap-1.5 text-[#6E666A]">
                          <Phone size={12} className="text-[#8E8589]" />
                          <span>{customer.phone}</span>
                        </p>
                      )}
                      {!customer.email && !customer.phone && (
                        <span className="text-[#8A8286]">—</span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 font-medium text-[#2A2527] whitespace-nowrap">
                    {customer.ordersCount}
                  </td>

                  <td className="py-3.5 px-3 font-semibold text-[#1E1E24] whitespace-nowrap">
                    {formatAmount(customer.totalSpent)}
                  </td>

                  <td className="py-3.5 px-3 text-[#5E575A] whitespace-nowrap">
                    {formatDate(customer.joinedAt)}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        customer.isActive
                          ? 'bg-[#E6F7EE] text-[#157A46] border-[#B7E7CE]'
                          : 'bg-[#FDECEF] text-[#B91C4A] border-[#F9C6D2]'
                      }`}
                    >
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectCustomer(customer)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#686064] hover:bg-[#F7ECF1] hover:text-[#B73262] transition-colors cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 sm:px-5 py-3.5 border-t border-[#F4EAEE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5E575A]">
        <span>
          {startIdx}-{endIdx} of {totalFilteredCount} Customers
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