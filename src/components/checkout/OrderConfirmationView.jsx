'use client';

import React from 'react';
import Link from 'next/link';
import { FiCheck, FiShoppingBag } from 'react-icons/fi';

export default function OrderConfirmationView({ placedOrder }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Confirmation Card */}
      <div className="lg:col-span-8 bg-[#FAF4F4] rounded-2xl border border-[#EAE1E1] shadow-[0_6px_24px_rgba(30,27,46,0.04)] overflow-hidden">
        <div className="p-7 sm:p-10 text-center space-y-5">
          <h1 className="font-serif text-3xl sm:text-[40px] text-[#1E1E24] font-normal tracking-tight">
            Thank You for Your Order!
          </h1>

          <div className="flex justify-center pt-1">
            <div className="w-20 h-20 rounded-full bg-[#F3E2E2] flex items-center justify-center text-[#DDA8A8]">
              <FiCheck size={38} strokeWidth={2.2} />
            </div>
          </div>

          <div className="space-y-1.5 text-xs sm:text-[15px] text-[#2A2625] leading-relaxed max-w-md mx-auto">
            <p>
              Your order{' '}
              <strong className="font-bold text-[#1E1E24]">
                #{placedOrder.orderNumber}
              </strong>{' '}
              has been successfully placed.
            </p>
            <p>
              A confirmation email has been sent to{' '}
              <strong className="font-bold text-[#1E1E24]">
                {placedOrder.email}
              </strong>
              .
            </p>
            <p>We&apos;ll notify you when your items ship.</p>
          </div>
        </div>

        {placedOrder.items.length > 0 && (
          <div className="border-t border-[#E6DDDD] divide-y divide-[#E6DDDD] bg-[#FBF7F7]">
            {placedOrder.items.map((item) => (
              <div
                key={item.id}
                className="px-6 sm:px-8 py-3.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-lg bg-white border border-[#E6DDDD] overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiShoppingBag size={16} className="text-[#8E8684]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-[#1E1E24] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B625F] mt-0.5">
                      Q{item.quantity}
                    </p>
                  </div>
                </div>

                <span className="text-xs sm:text-sm font-medium text-[#1E1E24] shrink-0">
                  {item.quantity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Summary Card */}
      <div className="lg:col-span-4 bg-[#FAF4F4] rounded-2xl p-6 sm:p-7 border border-[#EAE1E1] shadow-[0_6px_24px_rgba(30,27,46,0.04)] space-y-5">
        <h2 className="text-lg font-bold text-[#1E1E24]">Order Summary</h2>

        <div className="space-y-3 text-xs sm:text-sm">
          <div className="flex items-center justify-between text-[#3A3533]">
            <span>Subtotal</span>
            <span className="font-medium text-[#1E1E24]">
              ${Number(placedOrder.subtotal).toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#3A3533]">
            <span>Shipping</span>
            <span className="font-medium text-[#1E1E24]">
              {placedOrder.shippingCost === 0
                ? 'FREE'
                : `$${Number(placedOrder.shippingCost).toFixed(2)}`}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#3A3533]">
            <span>Tax (estimated)</span>
            <span className="font-medium text-[#1E1E24]">
              ${Number(placedOrder.tax).toFixed(2)}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E6DDDD] flex items-center justify-between text-base font-bold text-[#1E1E24]">
            <span>Total</span>
            <span>${Number(placedOrder.totalAmount).toFixed(2)}</span>
          </div>
        </div>

        <div className="pt-1 text-center text-xs sm:text-[13px] text-[#3A3533] leading-snug">
          <p>
            Payment Received:{' '}
            <strong className="font-bold text-[#1E1E24]">
              ${Number(placedOrder.totalAmount).toFixed(2)}
            </strong>{' '}
            via
          </p>
          <p className="font-bold text-[#1E1E24]">
            {placedOrder.paymentMethodLabel}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <Link
            href={`/orders/${placedOrder.id || placedOrder.orderNumber}`}
            style={{
              background: 'linear-gradient(90deg, #F04B7A 0%, #DF3364 100%)',
            }}
            className="block w-full text-center rounded-full py-3 px-6 text-white text-sm font-semibold shadow-[0_6px_18px_rgba(232,67,116,0.28)] hover:opacity-95 transition-opacity"
          >
            View Order Details
          </Link>

          <div className="text-center">
            <Link
              href="/shop"
              className="inline-block text-xs sm:text-sm text-[#3A3533] underline underline-offset-4 hover:text-[#1E1E24]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}