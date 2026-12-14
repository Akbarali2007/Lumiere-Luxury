'use client';

import React from 'react';

export default function OrderInsightsSidebar({
  locationInsights,
  paymentInsights,
}) {
  return (
    <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] p-5 space-y-6">
      <h2 className="font-serif text-xl font-semibold text-[#1E1E24]">
        Order Insights
      </h2>

      {/* Orders by Location */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#2C2729]">
          Orders by Location
        </h3>

        {locationInsights.length === 0 ? (
          <p className="text-xs text-[#8A8286]">No location data yet.</p>
        ) : (
          <div className="h-36 flex items-end justify-around gap-3 pt-4 pb-1 px-2 border-b border-[#EFE4E8]">
            {locationInsights.map((loc) => (
              <div
                key={loc.label}
                className="flex flex-col items-center flex-1 h-full justify-end"
              >
                <span className="text-[11px] font-semibold text-[#3A3537] mb-1">
                  {loc.percent}%
                </span>
                <div
                  style={{ height: `${Math.max(12, loc.percent)}%` }}
                  className="w-full max-w-[34px] rounded-t-lg bg-gradient-to-t from-[#5C6BC0] to-[#7986CB] transition-all"
                />
                <span className="text-[11px] text-[#686064] mt-1.5 truncate max-w-full">
                  {loc.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Method Breakdown */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#2C2729]">
          Payment Method Breakdown
        </h3>

        {paymentInsights.length === 0 ? (
          <p className="text-xs text-[#8A8286]">No payment data yet.</p>
        ) : (
          <div className="space-y-2.5">
            {paymentInsights.map((item) => (
              <div key={item.method} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#3A3537] font-medium">
                    <span
                      style={{ backgroundColor: item.color }}
                      className="w-2.5 h-2.5 rounded-full inline-block"
                    />
                    {item.method}
                  </span>
                  <span className="text-[#686064] font-semibold">
                    {item.percent}% ({item.count})
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F6ECF0] overflow-hidden">
                  <div
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: item.color,
                    }}
                    className="h-full rounded-full transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}