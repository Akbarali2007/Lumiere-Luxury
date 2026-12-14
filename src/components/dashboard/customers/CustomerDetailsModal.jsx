'use client';

import React from 'react';
import { X, Mail, Phone, MapPin, ShoppingBag, DollarSign } from 'lucide-react';
import { formatDate, formatAmount } from './customersHelpers';

export default function CustomerDetailsModal({ customer, onClose }) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#F0E2E7] max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-[#F4EAEE] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#FCE8F0] text-[#B73262] font-bold text-base flex items-center justify-center shrink-0">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1E1E24]">
                {customer.name}
              </h3>
              <p className="text-xs text-[#787074]">
                Joined {formatDate(customer.joinedAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E666A] hover:bg-[#F8EFF2] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#FFF9FB] border border-[#F4E6EC] rounded-xl p-3">
            <p className="text-[11px] text-[#787074] inline-flex items-center gap-1">
              <ShoppingBag size={12} className="text-[#D82B6A]" /> Total Orders
            </p>
            <p className="text-lg font-bold text-[#1E1E24] mt-0.5">
              {customer.ordersCount}
            </p>
          </div>
          <div className="bg-[#FFF9FB] border border-[#F4E6EC] rounded-xl p-3">
            <p className="text-[11px] text-[#787074] inline-flex items-center gap-1">
              <DollarSign size={12} className="text-[#D82B6A]" /> Total Spent
            </p>
            <p className="text-lg font-bold text-[#1E1E24] mt-0.5">
              {formatAmount(customer.totalSpent)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs text-[#3A3537]">
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-[#8E8589] shrink-0" />
            <span>{customer.email || 'Email not provided'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-[#8E8589] shrink-0" />
            <span>{customer.phone || 'Phone not provided'}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={14} className="text-[#8E8589] shrink-0 mt-0.5" />
            <span>{customer.addressText || 'Not provided'}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#F4EAEE] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
            }}
            className="px-4 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}