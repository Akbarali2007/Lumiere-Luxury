'use client';

import React from 'react';

const STATS = [
  { value: '8+', label: 'Years of Heritage' },
  { value: '15K+', label: 'Happy Customers' },
  { value: '100%', label: 'Ethical Leather' },
  { value: '45+', label: 'Global Boutiques' },
];

export default function StatsStrip() {
  return (
    <section className="bg-[#F6ECE8] border-y border-[#EFE2DC] py-8">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#FBF6F4] border border-[#E7D8D2] rounded-xl px-4 py-6 text-center shadow-[0_2px_10px_rgba(30,27,46,0.02)]"
            >
              <div className="font-serif text-2xl sm:text-3xl text-[#1E1E24] font-medium">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[#5E5552]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}