'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const CATEGORIES = [
  {
    id: 'bags',
    title: "Women's Bags",
    href: '/shop?category=Bags',
    image: '/Bages.jpg',
    bgClass: 'bg-[#F8DCE6]',
  },
  {
    id: 'dresses',
    title: 'Western Dresses',
    href: '/shop?category=Dresses',
    image: '/Dresses.webp',
    bgClass: 'bg-[#F6E3DD]',
  },
  {
    id: 'heels',
    title: 'Heels',
    href: '/shop?category=Heels',
    image: '/Heels.webp',
    bgClass: 'bg-[#F1E8E4]',
  },
  {
    id: 'accessories',
    title: 'Accessories',
    href: '/shop?category=Accessories',
    image: '/Accessories.jpg',
    bgClass: 'bg-[#F6E6DC]',
  },
];

export default function ShopByCategory() {
  return (
    <section className="w-full py-12 lg:py-10 bg-white">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-18">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E1B2E] tracking-tight">
            Shop by Category
          </h2>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E04F80] hover:text-[#C93E6D] transition-colors group"
          >
            <span>View All</span>
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* 4-Column Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={category.href}
              className="group bg-white rounded-2xl border border-slate-100 shadow-[0_6px_24px_rgba(30,27,46,0.04)] hover:shadow-[0_12px_30px_rgba(224,79,128,0.10)] transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Top Image Box */}
              <div
                className={`relative w-full h-44 sm:h-48 ${category.bgClass} overflow-hidden`}
              >
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Title & Shop Now Link */}
              <div className="p-4 sm:p-5 bg-white flex flex-col justify-between">
                <h3 className="text-sm sm:text-base font-bold text-[#1E1B2E] group-hover:text-[#E04F80] transition-colors">
                  {category.title}
                </h3>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#E04F80] mt-1.5">
                  <span>Shop Now</span>
                  <ArrowRight
                    size={13}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}