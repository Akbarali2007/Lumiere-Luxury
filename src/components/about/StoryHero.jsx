'use client';

import React, { useState } from 'react';

// Agar aapki images `public/about/` mein hain to `/about/filename.jpg` use karein.
// Agar `public/images/about/` mein hain to `/images/about/filename.jpg` kar dein.
const STORY_IMAGES = [
  {
    src: '/4.jpg',
    fallback: '/products/bag-cream.jpg',
    alt: 'Design studio table',
  },
  {
    src: '/5.jpg',
    fallback: '/products/bag-cream.jpg',
    alt: 'Artisan sewing leather',
  },
  {
    src: '/6.jpg',
    fallback: '/products/bag-cream.jpg',
    alt: 'Handcrafted leather bags',
  },
];

export default function StoryHero() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  const getGridTemplateColumns = () => {
    if (hoveredIndex === null) {
      return '1fr 1fr 1fr';
    }
    return STORY_IMAGES.map((_, idx) =>
      idx === hoveredIndex ? '1.65fr' : '0.675fr'
    ).join(' ');
  };

  const handleImageError = (src, fallback) => {
    setBrokenImages((prev) => {
      if (prev[src]) return prev;
      return { ...prev, [src]: fallback };
    });
  };

  return (
    <section className="bg-[#F6ECE8] border-b border-[#EFE2DC] overflow-hidden">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-18 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#1E1E24] font-normal">
              Our Story — Timeless Elegance &amp; Modern Craft
            </h1>
            <p className="text-sm sm:text-base text-[#5A5250]">
              Crafting luxury with passion since 2018
            </p>
          </div>

          <div
            onMouseLeave={() => setHoveredIndex(null)}
            style={{
              gridTemplateColumns: getGridTemplateColumns(),
              transition:
                'grid-template-columns 450ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="lg:col-span-7 grid gap-3 sm:gap-4 px-2 h-48 sm:h-56 lg:h-64"
          >
            {STORY_IMAGES.map((img, idx) => {
              const isHovered = hoveredIndex === idx;
              const isDimmed = hoveredIndex !== null && !isHovered;
              const activeSrc = brokenImages[img.src] || img.src;

              return (
                <div
                  key={img.src}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  style={{
                    transform: isHovered ? 'skewX(-5deg)' : 'skewX(-7deg)',
                    transition:
                      'transform 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease, box-shadow 350ms ease',
                  }}
                  className={`h-full min-w-0 rounded-2xl overflow-hidden bg-[#EADCD6] cursor-pointer ${
                    isHovered
                      ? 'shadow-lg opacity-100 z-10'
                      : isDimmed
                        ? 'opacity-80 shadow-sm'
                        : 'opacity-100 shadow-sm'
                  }`}
                >
                  <img
                    src={activeSrc}
                    alt={img.alt}
                    onError={() => handleImageError(img.src, img.fallback)}
                    style={{
                      transform: isHovered
                        ? 'skewX(5deg) scale(1.14)'
                        : 'skewX(7deg) scale(1.2)',
                      transition:
                        'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}