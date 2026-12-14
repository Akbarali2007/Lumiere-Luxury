'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

const HERO_IMAGE = '/8.jpg';

export default function NewArrivalHero() {
  const [imgHidden, setImgHidden] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6ECE8] via-[#F4E6E1] to-[#EAD7D0] border border-[#EFE2DC] min-h-[210px] sm:min-h-[235px] flex items-center">
      {!imgHidden && (
        <div className="hidden md:block absolute right-0 top-0 h-full w-[54%]">
          <img
            src={HERO_IMAGE}
            alt="Season 2026 Collection handbags and dresses"
            onError={() => setImgHidden(true)}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4E6E1] via-[#F4E6E1]/40 to-transparent" />
        </div>
      )}

      <div className="relative z-10 px-6 sm:px-10 py-8 max-w-xl space-y-2.5">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-[40px] leading-[1.15] text-[#1E1E24] font-normal">
          New Arrivals — Fresh Styles Just for You
        </h1>
        <p className="text-sm text-[#4E4644]">Season 2026 Collection</p>

        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7A3856] hover:bg-[#652C46] text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
          >
            <span>Shop Collection</span>
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}