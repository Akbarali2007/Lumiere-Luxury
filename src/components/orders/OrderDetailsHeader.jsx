'use client';

import React from 'react';

function formatPlacedDate(rawDate) {
  const d = rawDate ? new Date(rawDate) : new Date();
  if (Number.isNaN(d.getTime())) return 'May 15, 2024';
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function OrderDetailsHeader({
  order,
  onTrackShipment,
  onDownloadInvoice,
}) {
  return (
    <div className="bg-[#FAF4F4] rounded-2xl px-6 py-5 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] text-center space-y-3.5">
      <p className="text-sm sm:text-base text-[#1E1E24] font-medium">
        <strong className="font-bold">Order #{order.orderNumber}</strong> Placed
        on{' '}
        <strong className="font-bold">
          {formatPlacedDate(order.createdAt)}
        </strong>
        . Status: <strong className="font-bold">{order.status}</strong>.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onTrackShipment}
          style={{
            background: 'linear-gradient(90deg, #F04B7A 0%, #DF3364 100%)',
          }}
          className="rounded-full px-6 py-2 text-white text-xs sm:text-sm font-semibold shadow-[0_4px_14px_rgba(232,67,116,0.25)] hover:opacity-95 transition-opacity cursor-pointer"
        >
          Track Shipment
        </button>

        <button
          type="button"
          onClick={onDownloadInvoice}
          className="rounded-full px-6 py-2 bg-white border border-[#DFD5D5] text-[#1E1E24] text-xs sm:text-sm font-medium hover:bg-[#FBF8F8] transition-colors cursor-pointer"
        >
          Download Invoice
        </button>
      </div>
    </div>
  );
}