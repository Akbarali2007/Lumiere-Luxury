'use client';

import React from 'react';
import { FaStar } from 'react-icons/fa';

export default function CustomerLoveSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-12 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-3">
          <h2 className="font-serif text-2xl sm:text-[28px] leading-snug text-[#1E1E24] font-normal">
            Customer Love
          </h2>
        </div>

        <div className="lg:col-span-9 text-center lg:pl-6 space-y-2.5">
          <div className="flex items-center justify-center gap-1 text-[#E5A93C]">
            {[...Array(5)].map((_, i) => (
              <FaStar key={i} size={15} />
            ))}
          </div>

          <blockquote className="text-xs sm:text-sm leading-relaxed text-[#3B3432] max-w-xl mx-auto">
            “Lumière creates bags that are truly works of art. The quality,
            craftsmanship, and elegant styling make every piece feel timeless.”
          </blockquote>

          <p className="text-xs font-medium text-[#5A5250]">— Olivia K.</p>
        </div>
      </div>
    </section>
  );
}