'use client';

import React from 'react';
import { GiSewingNeedle, GiPlantRoots, GiGlobe } from 'react-icons/gi';

const VALUES = [
  {
    icon: GiSewingNeedle,
    title: 'Artisan Craftsmanship',
    description:
      'Each bag is handmade by master artisans with meticulously selected materials.',
  },
  {
    icon: GiPlantRoots,
    title: 'Sustainable Materials',
    description:
      'We use 100% ethically sourced materials to ensure environmental responsibility.',
  },
  {
    icon: GiGlobe,
    title: 'Worldwide Delivery',
    description:
      'Sending our timeless collections with care to our global family.',
  },
];

export default function CraftsmanshipSection() {
  return (
    <section className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-16 py-12 lg:py-14">
      <h2 className="font-serif text-2xl sm:text-3xl text-center text-[#1E1E24] font-normal mb-8">
        Our Craftsmanship &amp; Values
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {VALUES.map((item) => {
          const IconComponent = item.icon;
          return (
            <div
              key={item.title}
              className="bg-[#F7EFEA] border border-[#E6D7D1] rounded-xl p-6 text-center flex flex-col items-center"
            >
              <IconComponent size={26} className="text-[#4A413E] mb-3.5" />
              <h3 className="text-sm font-bold text-[#1E1E24] mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#5A5250] max-w-xs">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}