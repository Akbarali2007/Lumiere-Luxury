'use client';

import React from 'react';

export default function OrderTotalsCard({ order }) {
  return (
    <div className="lg:col-span-4 bg-[#FAF4F4] rounded-2xl p-6 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] space-y-4">
      <h2 className="text-lg font-bold text-[#1E1E24]">Order Totals</h2>

      <div className="space-y-3 text-xs sm:text-sm">
        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Subtotal</span>
          <span className="font-medium text-[#1E1E24]">
            ${Number(order.subtotal).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Shipping</span>
          <span className="font-medium text-[#1E1E24]">
            {order.shippingCost === 0
              ? 'FREE'
              : `$${Number(order.shippingCost).toFixed(2)}`}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#3A3533]">
          <span>Tax (estimated)</span>
          <span className="font-medium text-[#1E1E24]">
            ${Number(order.tax).toFixed(2)}
          </span>
        </div>

        <div className="pt-3 border-t border-[#E6DDDD] flex items-center justify-between text-base font-bold text-[#1E1E24]">
          <span>Grand Total:</span>
          <span>${Number(order.totalAmount).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}