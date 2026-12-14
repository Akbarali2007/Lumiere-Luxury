'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

const BOUTIQUE_IMAGE = '/7.jpg';
const FALLBACK_IMAGE = '/products/bag-cream.jpg';

export default function BrandStorySection() {
  const [imgSrc, setImgSrc] = useState(BOUTIQUE_IMAGE);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6">
          <div
            style={{ borderRadius: '110px 18px 18px 110px' }}
            className="aspect-[16/10] w-full overflow-hidden bg-[#EADCD6] shadow-[0_8px_24px_rgba(30,27,46,0.06)]"
          >
            <img
              src={imgSrc}
              alt="Lumière boutique interior"
              onError={() => setImgSrc(FALLBACK_IMAGE)}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1E24] font-normal">
            About Lumière
          </h2>

          <p className="text-sm leading-relaxed text-[#4E4644]">
            We believe in creating pieces that go beyond trends, celebrating the
            art of hand-crafted leather and sustainable fashion.
          </p>

          <p className="text-sm leading-relaxed text-[#4E4644]">
            At Lumière, we honor age-old traditions while embracing contemporary
            lifestyles.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-6">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C9B8B2] bg-white/70 hover:bg-white text-xs sm:text-sm font-medium text-[#1E1E24] transition-colors"
            >
              <span>Read More</span>
              <FiArrowRight size={14} />
            </Link>

            <svg
              viewBox="0 0 180 55"
              className="h-11 w-auto text-[#2A2524]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Signature"
            >
              <path
                d="M12 40C20 18 32 10 35 22C38 34 24 44 22 36C20 28 42 22 48 34C51 40 58 26 65 32C70 36 76 28 84 33C92 38 106 24 126 28C142 31 156 26 168 29"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}