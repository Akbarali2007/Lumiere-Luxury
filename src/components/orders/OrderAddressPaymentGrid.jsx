'use client';

import React from 'react';

export default function OrderAddressPaymentGrid({ order }) {
  const cityStateZip = [
    order.address.city,
    [order.address.state, order.address.pincode].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="bg-[#FAF4F4] rounded-2xl p-5 sm:p-6 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] space-y-1.5">
        <h2 className="text-sm sm:text-base font-bold text-[#1E1E24]">
          Shipping Address:
        </h2>
        <p className="text-xs sm:text-sm text-[#2A2625]">
          {order.address.fullName}
        </p>
        {order.address.addressLine && (
          <p className="text-xs sm:text-sm text-[#2A2625]">
            {order.address.addressLine}
          </p>
        )}
        {cityStateZip && (
          <p className="text-xs sm:text-sm text-[#2A2625]">{cityStateZip}</p>
        )}
        {order.address.phone && (
          <p className="text-xs text-[#6B625F] pt-0.5">{order.address.phone}</p>
        )}
      </div>

      <div className="bg-[#FAF4F4] rounded-2xl p-5 sm:p-6 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] space-y-2.5">
        <div className="space-y-1">
          <h2 className="text-sm sm:text-base font-bold text-[#1E1E24]">
            Payment Method:
          </h2>
          <p className="text-xs sm:text-sm text-[#2A2625]">
            {order.paymentMethodLabel}
          </p>
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[#1E1E24]">
            Billing Address:
          </h3>
          <p className="text-xs sm:text-sm text-[#2A2625]">
            {order.billingAddressLabel}
          </p>
        </div>
      </div>
    </div>
  );
}