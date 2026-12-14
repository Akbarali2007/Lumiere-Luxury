'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Truck,
  RefreshCw,
  ShieldCheck,
  Headphones,
  Heart,
} from 'lucide-react';
import { Playfair_Display, Great_Vibes } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: ['400'],
});

export default function Hero() {
  const features = [
    {
      icon: Truck,
      title: 'Free Shipping',
      subtitle: 'On orders over $50',
    },
    {
      icon: RefreshCw,
      title: 'Easy Returns',
      subtitle: 'Within 7 Days',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Payment',
      subtitle: '100% Protected',
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      subtitle: "We're here to help",
    },
  ];

  return (
    <section className="relative w-full overflow-hidden bg-[#F9EDF2]">
      {/* Full Background Image (Apni image ka path yahan /images/hero.jpeg ya jo bhi rakha ho wo set karein) */}
      <div
        className="absolute inset-0 bg-cover bg-center lg:bg-right bg-no-repeat"
        style={{ backgroundImage: "url('/Hero.jpg')" }}
      />

      {/* Mobile/Tablet par text readable rakhne ke liye halka gradient overlay (Desktop par clear rahega) */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#F9EDF2]/95 via-[#F9EDF2]/75 to-transparent lg:from-[#F9EDF2]/40 lg:via-transparent lg:to-transparent" />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-8xl mx-auto px-4 sm:px-6 lg:px-19 pt-14 pb-8 md:pt-20 md:pb-10 lg:pt-24 lg:pb-12">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between min-h-[420px] md:min-h-[470px]">
          {/* Left Typography & CTA Content */}
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#7E3B56] mb-3">
              NEW COLLECTION
            </p>

            <h1
              className={`${playfair.className} text-4xl sm:text-5xl lg:text-[62px] font-bold text-[#1E1B2E] leading-[1.08] tracking-tight`}
            >
              Trendy Styles
            </h1>

            <span
              className={`${greatVibes.className} block text-5xl sm:text-6xl lg:text-[74px] text-[#D44476] leading-[1.05] mt-1 mb-4`}
            >
              For Every You
            </span>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-md mb-8 font-normal">
              Explore our latest collection of women&apos;s bags, western dresses
              and heels, Style, comfort and elegance — all in one place.
            </p>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F54278] hover:bg-[#E03166] text-white text-sm font-semibold shadow-lg shadow-[#F54278]/30 transition-all duration-200 hover:translate-y-[-1px]"
            >
              <span>Shop Now</span>
              <ArrowRight size={17} strokeWidth={2.2} />
            </Link>
          </div>

          {/* Right Side Floating Handwritten Quote ("Good Style Good Mood") */}
          <div className="hidden xl:flex flex-col items-center self-start mt-2 mr-4 select-none">
            <div
              className={`${greatVibes.className} text-[40px] leading-[1.05] text-[#2A2633] text-center -rotate-6`}
            >
              <span className="block">Good</span>
              <span className="block">Style</span>
              <span className="block">Good</span>
              <span className="block">Mood</span>
            </div>
            <Heart
              size={18}
              className="text-[#E04F80] mt-1 -rotate-12"
              strokeWidth={2}
            />
          </div>
        </div>

        {/* Bottom Floating White Trust Badges Strip */}
        <div className="mt-10 lg:mt-12 bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white px-6 py-5 sm:px-7 sm:py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#FCECF2] text-[#2A2633] flex items-center justify-center shrink-0">
                    <Icon size={20} strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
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