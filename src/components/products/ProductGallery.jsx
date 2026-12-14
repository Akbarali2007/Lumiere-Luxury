'use client';

import React, { useState, useEffect } from 'react';
import { FiTruck, FiRotateCcw, FiHeadphones, FiShield } from 'react-icons/fi';

const FALLBACK_IMAGE = '/products/bag-cream.jpg';

export default function ProductGallery({
  images = [],
  title = 'Product',
  activeColorName = '',
}) {
  const safeImages =
    Array.isArray(images) && images.length > 0 ? images : [FALLBACK_IMAGE];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mainSrc, setMainSrc] = useState(safeImages[0]);

  useEffect(() => {
    setSelectedIndex(0);
    setMainSrc(safeImages[0] || FALLBACK_IMAGE);
  }, [images]);

  const handleSelectImage = (idx) => {
    setSelectedIndex(idx);
    setMainSrc(safeImages[idx] || FALLBACK_IMAGE);
  };

  return (
    <div className="space-y-4">
      {/* Main Hero Image Frame */}
      <div className="relative aspect-[4/4.2] w-full rounded-[20px] bg-[#F3EAE7] border border-[#EFE6E2] overflow-hidden shadow-[0_6px_24px_rgba(30,27,46,0.04)]">
        <img
          src={mainSrc}
          alt={title}
          onError={() => setMainSrc(FALLBACK_IMAGE)}
          className="w-full h-full object-cover object-center transition-transform duration-300"
        />
      </div>

      {/* 4 Thumbnails Row */}
      <div className="grid grid-cols-4 gap-3.5">
        {safeImages.slice(0, 4).map((imgUrl, idx) => {
          const isActive = idx === selectedIndex;
          return (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => handleSelectImage(idx)}
              className={`aspect-square rounded-xl overflow-hidden bg-[#F3EAE7] border-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-[#C85A7C] shadow-xs'
                  : 'border-[#EFE6E2] opacity-80 hover:opacity-100'
              }`}
            >
              <img
                src={imgUrl}
                alt={`${title} view ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Trust Strip (Image ke neeche left side) */}
      <div className="pt-3 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#5E5552]">
        <div className="flex items-center gap-2">
          <FiTruck size={16} className="text-[#3A3533] shrink-0" />
          <div className="leading-tight">
            <p className="font-semibold text-[#1E1E24]">Free Shipping</p>
            <p className="text-[10.5px] text-[#7A706D]">On orders over $50</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <FiRotateCcw size={15} className="text-[#3A3533] shrink-0" />
          <div className="leading-tight">
            <p className="font-semibold text-[#1E1E24]">Easy Returns</p>
            <p className="text-[10.5px] text-[#7A706D]">Within 7 Days</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <FiShield size={15} className="text-[#3A3533] shrink-0" />
        </div>

        <div className="flex items-center gap-2">
          <FiHeadphones size={16} className="text-[#3A3533] shrink-0" />
          <div className="leading-tight">
            <p className="font-semibold text-[#1E1E24]">24/7 Support</p>
            <p className="text-[10.5px] text-[#7A706D]">
              {activeColorName
                ? `${activeColorName} • We're here to help`
                : "We're here to help"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}