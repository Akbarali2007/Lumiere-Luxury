'use client';

import React from 'react';
import NewArrivalCard from './NewArrivalCard';

export default function NewArrivalGrid({
  products,
  loading,
  wishlist,
  onToggleWishlist,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-3 border border-[#EFE6E2] animate-pulse"
          >
            <div className="aspect-[4/4.6] w-full rounded-xl bg-[#F4ECE9] mb-3" />
            <div className="h-4 w-3/4 bg-[#F4ECE9] rounded mb-2" />
            <div className="h-4 w-1/2 bg-[#F4ECE9] rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-[#EFE6E2]">
        <p className="text-sm text-[#6B625F]">
          No recently uploaded or updated products found in this category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {products.map((item) => (
        <NewArrivalCard
          key={item.id}
          item={item}
          isWished={wishlist.includes(item.id)}
          onToggleWishlist={onToggleWishlist}
        />
      ))}
    </div>
  );
}