'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiHeart } from 'react-icons/fi';
import { FaHeart, FaStar } from 'react-icons/fa';

const FALLBACK_IMAGE = '/products/bag-cream.jpg';

function RelatedMiniCard({
  item,
  isWished,
  isBusyWishlist,
  onToggleWishlist,
}) {
  const [imgSrc, setImgSrc] = useState(item?.image || FALLBACK_IMAGE);
  const pid = String(item?.id || item?._id || '');
  const href = pid ? `/products/${encodeURIComponent(pid)}` : '/shop';
  const price = Number(item?.price ?? 0);

  return (
    <div className="bg-white rounded-2xl p-2.5 border border-[#EFE6E2] shadow-[0_3px_14px_rgba(30,27,46,0.03)] hover:shadow-[0_8px_22px_rgba(30,27,46,0.06)] transition-all flex flex-col">
      <div className="relative aspect-[4/3.8] w-full rounded-xl bg-[#F3EAE7] overflow-hidden mb-2">
        <Link href={href} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={item?.title || 'Product'}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
          />
        </Link>

        <button
          type="button"
          disabled={isBusyWishlist}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist?.(pid);
          }}
          aria-label="Toggle wishlist"
          className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center text-[#5E5552] hover:text-[#D82B6A] transition-colors cursor-pointer disabled:opacity-50"
          style={{ position: 'absolute', top: '8px', right: '8px' }}
        >
          {isWished ? (
            <FaHeart size={11} className="text-[#D82B6A]" />
          ) : (
            <FiHeart size={12} />
          )}
        </button>
      </div>

      <Link href={href} className="px-0.5">
        <p className="text-xs font-semibold text-[#1E1E24] truncate hover:text-[#D82B6A] transition-colors">
          {item?.title || 'Product'}
        </p>
        <div className="flex items-center justify-between gap-1 mt-1">
          <span className="text-xs font-bold text-[#1E1E24]">
            ${price.toFixed(0)}
          </span>
          <div className="flex items-center gap-0.5 text-[#E5A93C]">
            {[...Array(5)].map((_, i) => (
              <FaStar key={i} size={9} />
            ))}
          </div>
        </div>
      </Link>
    </div>
  );
}

export default function RelatedProductsSection({
  products = [],
  wishlist = [],
  busyWishlistId = '',
  onToggleWishlist,
}) {
  if (!Array.isArray(products) || products.length === 0) return null;

  return (
    <div className="pt-3 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg sm:text-xl text-[#1E1E24] font-normal">
          You May Also Like
        </h2>
        <Link
          href="/shop"
          className="text-[11px] font-medium text-[#7A706D] hover:text-[#1E1E24]"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {products.slice(0, 4).map((item, idx) => {
          const pid = String(item?.id || item?._id || idx);
          return (
            <RelatedMiniCard
              key={pid}
              item={item}
              isWished={wishlist.includes(pid)}
              isBusyWishlist={busyWishlistId === pid}
              onToggleWishlist={onToggleWishlist}
            />
          );
        })}
      </div>
    </div>
  );
}