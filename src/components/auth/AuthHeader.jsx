'use client';

import React from 'react';
import Link from 'next/link';

export default function AuthHeader() {
  return (
    <header className="relative z-20 w-full bg-transparent">
      <div className="max-w-8xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/Main-Logo.png"
            alt="Lumière Logo"
            className="w-11 h-11 object-contain drop-shadow-xs"
          />
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-tight text-[#1E1E24] leading-none">
              Lumière
            </span>
            <span className="text-[9px] font-semibold tracking-widest text-[#5E5552] uppercase mt-0.5">
              Bags & Fashion
            </span>
          </div>
        </Link>

        <Link
          href="/contact"
          className="text-xs sm:text-sm font-medium text-[#1E1E24]/80 hover:text-[#9E2A52] transition-colors"
        >
          Need Help?
        </Link>
      </div>
    </header>
  );
}