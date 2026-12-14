'use client';

import React from 'react';
import Link from 'next/link';
import { FiShoppingBag } from 'react-icons/fi';

export default function ProfileOrdersTab({ orders = [], loadingOrders }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-serif text-2xl text-[#1E1E24] font-normal">
          Order History
        </h3>
        <Link
          href="/shop"
          className="text-xs font-medium text-[#9E2A52] hover:underline"
        >
          Continue Shopping
        </Link>
      </div>

      {loadingOrders ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 rounded-xl bg-[#FBF6F4]" />
          <div className="h-16 rounded-xl bg-[#FBF6F4]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#1E1E24]">
            No orders found yet
          </p>
          <p className="text-xs text-[#6B625F]">
            Explore the Lumière collection and place your first order.
          </p>
          <Link
            href="/shop"
            style={{
              background: 'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
            }}
            className="inline-block rounded-full px-5 py-2 text-white text-xs font-medium"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[#EFE6E2]">
          {orders.map((ord) => {
            const visibleThumbs = (ord.items || []).slice(0, 2);
            const extraCount = Math.max(0, (ord.items || []).length - 2);

            return (
              <div
                key={ord.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Order Product Images */}
                  <div className="flex items-center -space-x-2 shrink-0">
                    {visibleThumbs.length > 0 ? (
                      visibleThumbs.map((item, i) => (
                        <div
                          key={`${ord.id}-img-${i}`}
                          className="w-12 h-12 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2] overflow-hidden flex items-center justify-center shadow-2xs"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title || `Order ${ord.shortCode}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FiShoppingBag
                              size={16}
                              className="text-[#8E8684]"
                            />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2] flex items-center justify-center text-[#8E8684]">
                        <FiShoppingBag size={16} />
                      </div>
                    )}

                    {extraCount > 0 && (
                      <span className="w-8 h-8 rounded-full bg-[#FCE8EE] border border-white text-[#9E2A52] text-[10px] font-bold flex items-center justify-center">
                        +{extraCount}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <Link
                      href={`/orders/${ord.id}`}
                      className="font-bold text-[#1E1E24] hover:text-[#D82B6A] transition-colors block truncate"
                    >
                      Order #{ord.shortCode || ord.id}
                    </Link>
                    {ord.firstItemTitle && (
                      <p className="text-xs text-[#5E5552] truncate">
                        {ord.firstItemTitle}
                        {extraCount > 0 ? ` +${extraCount} more` : ''}
                      </p>
                    )}
                    <p className="text-[11px] text-[#6B625F]">
                      {ord.date} • {ord.itemsCount}{' '}
                      {ord.itemsCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-[#FBF6F4] border border-[#EFE6E2] text-[11px] font-medium text-[#5E5552]">
                    {ord.status}
                  </span>
                  <span className="font-bold text-[#1E1E24]">
                    ${ord.total.toFixed(2)}
                  </span>
                  <Link
                    href={`/orders/${ord.id}`}
                    className="text-xs font-semibold text-[#9E2A52] hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}