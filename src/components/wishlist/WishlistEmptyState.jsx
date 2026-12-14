'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { FiHeart, FiArrowRight } from 'react-icons/fi';

export default function WishlistEmptyState({ mode = 'empty' }) {
  const router = useRouter();
  const isUnauthenticated = mode === 'unauthenticated';

  const handleClick = () => {
    router.push(isUnauthenticated ? '/login' : '/shop');
  };

  return (
    <div className="bg-white rounded-2xl p-10 border border-[#EFE6E2] text-center space-y-4 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-full bg-[#F6ECE8] text-[#1E1E24] flex items-center justify-center mx-auto">
        <FiHeart size={20} />
      </div>
      <h2 className="font-serif text-2xl text-[#1E1E24] font-normal">
        {isUnauthenticated ? 'Please log in first' : 'Your wishlist is empty'}
      </h2>
      <p className="text-xs sm:text-sm text-[#5E5552]">
        {isUnauthenticated
          ? 'Log in to your Lumière account to view and save your favorite items.'
          : 'No saved items yet. Visit the shop to add bags and fashion pieces to your wishlist.'}
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={handleClick}
          style={{
            background: 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(163,28,84,0.25)] hover:opacity-95 transition-opacity cursor-pointer"
        >
          <span>{isUnauthenticated ? 'Login' : 'Go to Shop'}</span>
          <FiArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}