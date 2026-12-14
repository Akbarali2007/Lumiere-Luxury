'use client';

import React from 'react';
import Link from 'next/link';
import { FiShoppingBag, FiArrowRight } from 'react-icons/fi';

export default function CartEmptyState({ mode = 'empty' }) {
  const isSignedOut = mode === 'signed-out';

  return (
    <div className="bg-white rounded-2xl p-10 border border-[#EFE6E2] text-center space-y-4 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-full bg-[#F6ECE8] text-[#1E1E24] flex items-center justify-center mx-auto">
        <FiShoppingBag size={20} />
      </div>
      <h2 className="font-serif text-2xl text-[#1E1E24] font-normal">
        {isSignedOut ? 'Sign in to view your cart' : 'Your bag is empty'}
      </h2>
      <p className="text-xs sm:text-sm text-[#5E5552]">
        {isSignedOut
          ? 'Your user session cookie was not found. Please log in to view your saved cart.'
          : 'Explore our latest arrivals and add your favorite pieces to your bag.'}
      </p>
      <div className="pt-2">
        <Link
          href={isSignedOut ? '/login' : '/shop'}
          style={{
            background: 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(163,28,84,0.25)] hover:opacity-95 transition-opacity"
        >
          <span>{isSignedOut ? 'Go to Login' : 'Continue Shopping'}</span>
          <FiArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}