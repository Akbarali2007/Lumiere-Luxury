'use client';

import React from 'react';

const STEPS = [
  { key: 'confirmed', label: 'Order Confirmed', offsetDays: 0 },
  { key: 'processing', label: 'Processing', offsetDays: 1 },
  { key: 'shipped', label: 'Shipped', offsetDays: 2 },
  { key: 'delivered', label: 'Estimated Delivery', offsetDays: 5 },
];

function formatShortDate(baseDate, offsetDays = 0) {
  const d = new Date(baseDate);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ShipmentTrackingCard({ order, trackingRef }) {
  const statusNormalized = String(order?.status || '').toLowerCase();
  const activeStepIndex =
    statusNormalized === 'delivered'
      ? 3
      : statusNormalized === 'shipped'
        ? 2
        : 1;

  return (
    <div
      ref={trackingRef}
      className="bg-[#FAF4F4] rounded-2xl p-5 sm:p-6 border border-[#EAE1E1] shadow-[0_4px_18px_rgba(30,27,46,0.03)] space-y-5"
    >
      <h2 className="text-sm sm:text-base font-bold text-[#1E1E24]">
        Shipment Tracking:{' '}
        <span className="font-bold text-[#1E1E24]">#{order.trackingCode}</span>
      </h2>

      <div className="relative px-2 sm:px-6 pt-2 pb-1">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#E5D7D7]" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#E84374] transition-all"
            style={{
              width: `${(activeStepIndex / (STEPS.length - 1)) * 100}%`,
            }}
          />

          {STEPS.map((st, idx) => {
            const reached = idx <= activeStepIndex;
            return (
              <div
                key={st.key}
                className="relative z-10 flex flex-col items-center"
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border-2 ${
                    reached
                      ? 'bg-[#E84374] border-[#E84374]'
                      : 'bg-[#FAF4F4] border-[#D8CACA]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 mt-3 text-center">
          {STEPS.map((st) => (
            <div
              key={st.key}
              className="text-[11px] sm:text-xs text-[#2A2625] leading-tight"
            >
              <p className="font-medium">{st.label}</p>
              <p className="text-[#6B625F] mt-0.5">
                ({formatShortDate(order.createdAt, st.offsetDays)})
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}