'use client';

import React from 'react';
import { FiTruck, FiRotateCcw, FiLock, FiShield } from 'react-icons/fi';

const TRUST_ICON_MAP = {
  shipping: FiTruck,
  returns: FiRotateCcw,
  payment: FiLock,
  support: FiShield,
};

export default function ContactTrustStrip({ features = [], loading }) {
  if (loading) {
    return (
      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="h-11 bg-[#EFE2DC] rounded-xl" />
        ))}
      </div>
    );
  }

  if (!features.length) return null;

  return (
    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
      {features.map((item, idx) => {
        const IconComponent = TRUST_ICON_MAP[item.iconKey] || FiShield;
        return (
          <div key={item.id || item.title || idx} className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-[#F6E6EA] text-[#1E1E24] flex items-center justify-center shrink-0">
              <IconComponent size={18} />
            </span>
            <div>
              <p className="text-xs sm:text-[13px] font-bold text-[#1E1E24]">
                {item.title}
              </p>
              {item.subtitle && (
                <p className="text-[11px] text-[#5E5552]">{item.subtitle}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}