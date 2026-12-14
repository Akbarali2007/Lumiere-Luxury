'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Sparkles,
  Award,
  Truck,
  ShieldCheck,
} from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Trendy Collection',
    subtitle: 'Latest styles & trends',
  },
  {
    icon: Award,
    title: 'Quality Products',
    subtitle: 'Premium materials',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    subtitle: 'Quick & reliable',
  },
  {
    icon: ShieldCheck,
    title: 'Hassle-Free Returns',
    subtitle: 'Shop with confidence',
  },
];

export default function StyleBannerSection() {
  return (
    <section className="w-full py-15 lg:py-4 bg-white">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-15 items-center">
          {/* Left / Main Banner Card (8 Columns) */}
          <div className="lg:col-span-8 relative min-h-[300px] sm:min-h-[340px] rounded-2xl overflow-hidden bg-[#FCE7F3] shadow-[0_6px_24px_rgba(30,27,46,0.04)] flex items-center justify-between">
            {/* Left Side: Banner Text & CTA */}
            <div className="relative z-10 w-full sm:w-[58%] p-7 sm:p-10 lg:p-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#151828] leading-[1.15] tracking-tight">
                Your Style.
                <span className="block">Our Priority.</span>
              </h2>

              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mt-3.5 mb-6">
                Premium quality fashion, curated for your everyday elegance.
              </p>

              <Link
                href="/new-arrivals"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-medium shadow-md transition-all duration-200 group"
              >
                <span>Explore New Arrivals</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>

            {/* Right Side: Clothing Rack & Hat Image */}
            <div className="hidden sm:block relative w-[60%] h-full min-h-[290px] sm:min-h-[340px] shrink-0">
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('/cloths.png')" }}
              />
              {/* Soft Left Blend into Baby Pink */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#FCE7F3] via-[#FCE7F3]/25 to-transparent" />
            </div>
          </div>

          {/* Right Vertical Highlights List (4 Columns) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5 lg:gap-6 py-1">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-full bg-[#FCE7F3]/70 text-[#151828] flex items-center justify-center shrink-0 group-hover:bg-[#FBCFE8] group-hover:text-[#DB2777] transition-colors duration-200">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#151828] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}