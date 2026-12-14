'use client';

import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

export default function CartSummaryCard({ totalCount, subtotal, formatMoney }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_8px_28px_rgba(30,27,46,0.04)] space-y-5">
      <h2 className="font-serif text-2xl text-[#1E1E24] font-normal">
        Order Summary
      </h2>

      <div className="space-y-3 text-xs sm:text-sm border-b border-[#EFE6E2] pb-4">
        <div className="flex items-center justify-between text-[#5E5552]">
          <span>Items ({totalCount})</span>
          <span>{formatMoney(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between font-semibold text-[#1E1E24] text-sm sm:text-base pt-1">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>
      </div>

      <Link
        href="/checkout"
        style={{
          background: 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
        }}
        className="w-full rounded-full py-3 px-6 text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(163,28,84,0.25)] hover:opacity-95 transition-opacity"
      >
        <span>Proceed to Checkout</span>
        <FiArrowRight size={15} />
      </Link>

      <Link
        href="/shop"
        className="block text-center text-xs text-[#5E5552] hover:text-[#9E2A52] transition-colors"
      >
        Continue Shopping
      </Link>
    </div>
  );
}