'use client';

import React from 'react';
import Link from 'next/link';
import { FiShoppingBag, FiShield } from 'react-icons/fi';

export default function CheckoutOrderSummary({
  items,
  subtotal,
  shippingCost,
  estimatedTax,
  grandTotal,
  placingOrder,
}) {
  const totalCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  return (
    <div className="lg:col-span-4 bg-[#FAF4F4] rounded-2xl p-6 sm:p-7 border border-[#EAE1E1] shadow-[0_6px_24px_rgba(30,27,46,0.04)] space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#1E1E24]">Order Summary</h2>
        {items.length > 0 && (
          <span className="text-xs font-medium text-[#6B625F]">
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {items.length > 0 ? (
        <div className="space-y-3 max-h-60 overflow-y-auto pr-1 border-b border-[#E6DDDD] pb-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 bg-white/80 rounded-xl p-2.5 border border-[#ECE2E2]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-12 h-12 rounded-lg bg-[#F5ECEC] border border-[#E6DDDD] overflow-hidden shrink-0 flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FiShoppingBag size={16} className="text-[#8E8684]" />
                  )}
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1E1E24] text-white text-[10px] font-bold flex items-center justify-center">
                    {item.quantity}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-semibold text-[#1E1E24] truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#6B625F] mt-0.5">
                    Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                  </p>
                </div>
              </div>

              <span className="text-xs sm:text-sm font-bold text-[#1E1E24] shrink-0">
                ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-4 px-3 rounded-xl bg-white/70 border border-[#ECE2E2] text-center space-y-2">
          <p className="text-xs text-[#6B625F]">
            Your cart is currently empty.
          </p>
          <Link
            href="/shop"
            className="inline-block text-xs font-semibold text-[#E84374] hover:underline"
          >
            Browse Products →
          </Link>
        </div>
      )}

      <div className="space-y-3 text-xs sm:text-sm">
        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Subtotal</span>
          <span className="font-medium text-[#1E1E24]">
            ${subtotal.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Shipping</span>
          <span className="font-medium text-[#1E1E24]">
            {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Tax (estimated)</span>
          <span className="font-medium text-[#1E1E24]">
            ${estimatedTax.toFixed(2)}
          </span>
        </div>

        <div className="pt-3 border-t border-[#E6DDDD] flex items-center justify-between text-base font-bold text-[#1E1E24]">
          <span>Total</span>
          <span>${grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={placingOrder || items.length === 0}
        style={{
          background: 'linear-gradient(90deg, #F04B7A 0%, #DF3364 100%)',
        }}
        className="w-full rounded-full py-3 px-6 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(232,67,116,0.28)] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
      >
        <span>{placingOrder ? 'Completing Order...' : 'Complete Order'}</span>
        <span aria-hidden="true">→</span>
      </button>

      <div className="pt-1 flex flex-col items-center gap-2.5">
        <div className="flex items-center justify-center gap-2.5">
          <span className="px-2 py-0.5 rounded bg-[#1A1F71] text-white text-[10px] font-bold tracking-wider">
            VISA
          </span>
          <span className="inline-flex items-center">
            <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
            <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
          </span>
          <span className="px-2 py-0.5 rounded bg-[#006FCF] text-white text-[10px] font-bold">
            AMEX
          </span>
          <span className="font-bold italic text-[#003087] text-xs">P</span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-[#3A3533] font-medium">
          <FiShield size={14} className="text-[#1E1E24]" />
          <span>Secure checkout</span>
        </div>
      </div>
    </div>
  );
}