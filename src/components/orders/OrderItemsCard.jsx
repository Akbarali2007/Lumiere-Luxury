'use client';

import React from 'react';
import { FiShoppingBag } from 'react-icons/fi';

export default function OrderItemsCard({ items = [] }) {
  return (
    <div className="bg-[#FAF4F4] rounded-2xl p-5 sm:p-6 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] space-y-4">
      <h2 className="text-base sm:text-lg font-bold text-[#1E1E24]">
        Order Items List
      </h2>

      <div className="divide-y divide-[#E6DDDD]">
        {items.map((item) => (
          <div
            key={item.id}
            className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-16 h-16 rounded-lg bg-white border border-[#E6DDDD] overflow-hidden shrink-0 flex items-center justify-center">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FiShoppingBag size={18} className="text-[#8E8684]" />
                )}
              </div>

              <div className="space-y-0.5 text-xs sm:text-[13px] text-[#2A2625]">
                <p className="font-semibold text-sm text-[#1E1E24]">
                  {item.title}
                </p>
                {item.size && <p>Size: {item.size}</p>}
                {item.color && <p>Color: {item.color}</p>}
                <p>Price: ${Number(item.price).toFixed(2)}</p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 text-xs sm:text-[13px] text-[#2A2625] shrink-0">
              <span>Qty: {item.quantity}</span>
              <span className="text-[#6B625F]">Subtotal</span>
              <span className="font-semibold text-sm text-[#1E1E24]">
                ${Number(item.subtotal).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}