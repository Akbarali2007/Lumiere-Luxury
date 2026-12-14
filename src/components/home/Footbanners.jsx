'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const BANNERS = [
  {
    title: 'New Arrivals',
    lines: ['Fresh Styles', 'Just for You'],
    href: '/new-arrivals',
    image: '/1.jpg',
    titleColor: 'text-[#C27863]',
  },
  {
    title: 'Luxury Bags',
    lines: ['Timeless Elegance'],
    href: '/shop',
    image: '/2.jpg',
    titleColor: 'text-[#C96B8B]',
  },
  {
    title: 'Heels Collection',
    lines: ['Step into Style'],
    href: '/shop',
    image: '/3.jpg',
    titleColor: 'text-[#1E293B]',
  },
];

export default function PromoBannersRow() {
  return (
    <section className="w-full py-2 bg-white">
      <div className="max-w-8xl mx-auto px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {BANNERS.map((banner) => (
            <div
              key={banner.title}
              className="relative min-h-[170px] sm:min-h-[130px] rounded-2xl overflow-hidden bg-cover bg-center bg-no-repeat flex items-center justify-center p-5"
              style={{ backgroundImage: `url('${banner.image}')` }}
            >
              <div className="relative z-10 flex flex-col items-center text-center">
                <h3
                  className={`text-lg sm:text-xl font-bold leading-snug ${banner.titleColor}`}
                >
                  {banner.title}
                </h3>

                {banner.lines.map((line) => (
                  <p
                    key={line}
                    className="text-sm sm:text-[15px] font-medium text-slate-700 leading-snug"
                  >
                    {line}
                  </p>
                ))}

                <Link
                  href={banner.href}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-900 hover:opacity-75 transition-opacity group"
                >
                  <span>Shop Now</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}