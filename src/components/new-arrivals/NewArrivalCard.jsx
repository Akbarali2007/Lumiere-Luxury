'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiHeart } from 'react-icons/fi';
import { FaHeart, FaStar } from 'react-icons/fa';

const FALLBACK_IMAGE = '/products/bag-cream.jpg';

export default function NewArrivalCard({
  item,
  isWished,
  onToggleWishlist,
  productBasePath = '/products',
}) {
  const [imgSrc, setImgSrc] = useState(item?.image || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(item?.image || FALLBACK_IMAGE);
  }, [item?.image]);

  if (!item) return null;

  const productId = item.id ?? item._id ?? item.slug ?? '';
  const productHref = productId
    ? `${productBasePath.replace(/\/+$/, '')}/${encodeURIComponent(String(productId))}`
    : '#';

  const safePrice = Number.isNaN(Number(item.price)) ? 0 : Number(item.price);
  const safeOldPrice = Number.isNaN(Number(item.oldPrice))
    ? 0
    : Number(item.oldPrice);
  const safeReviews = Number.isNaN(Number(item.reviews))
    ? 0
    : Number(item.reviews);
  const safeRating = Math.min(
    5,
    Math.max(1, Math.round(Number(item.rating) || 5))
  );

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleWishlist?.(item);
  };

  return (
    <div className="bg-white rounded-2xl p-3 border border-[#EFE6E2] shadow-[0_4px_16px_rgba(30,27,46,0.03)] hover:shadow-[0_10px_24px_rgba(30,27,46,0.06)] transition-all duration-200 flex flex-col">
      <div className="relative aspect-[4/4.6] w-full rounded-xl bg-[#F4ECE9] overflow-hidden mb-3">
        <Link
          href={productHref}
          aria-label={`View ${item.title || 'product'} details`}
          className="block w-full h-full"
        >
          <img
            src={imgSrc}
            alt={item.title || 'New Arrival Product'}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {item.isNew && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#F8F3F1]/95 text-[10px] font-semibold tracking-wider text-[#5A5250] uppercase">
            NEW
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            isWished
              ? `Remove ${item.title} from wishlist`
              : `Save ${item.title} to wishlist`
          }
          aria-pressed={Boolean(isWished)}
          className="z-10 absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/85 hover:bg-white flex items-center justify-center text-[#7A706D] transition-colors cursor-pointer"
        >
          {isWished ? (
            <FaHeart size={13} className="text-[#A33658]" />
          ) : (
            <FiHeart size={14} />
          )}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 px-0.5">
        <Link
          href={productHref}
          className="text-[13px] font-bold text-[#1E1E24] hover:text-[#A33658] leading-snug line-clamp-1 transition-colors"
        >
          {item.title || 'Untitled Product'}
        </Link>
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={isWished ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={Boolean(isWished)}
          className="text-[#8E8481] hover:text-[#A33658] shrink-0 cursor-pointer"
        >
          {isWished ? (
            <FaHeart size={12} className="text-[#A33658]" />
          ) : (
            <FiHeart size={13} />
          )}
        </button>
      </div>

      <Link href={productHref} className="flex items-center gap-2 mt-1 px-0.5">
        <span className="text-[13px] font-bold text-[#1E1E24]">
          ${safePrice.toFixed(2)}
        </span>
        {safeOldPrice > safePrice && (
          <span className="text-xs text-[#9B918E] line-through">
            ${safeOldPrice.toFixed(2)}
          </span>
        )}
      </Link>

      <div className="flex items-center gap-1 mt-1.5 px-0.5">
        <div className="flex items-center gap-0.5 text-[#E5A93C]">
          {[...Array(safeRating)].map((_, idx) => (
            <FaStar key={idx} size={11} />
          ))}
        </div>
        <span className="text-[11px] text-[#7A706D] ml-0.5">
          ({safeReviews})
        </span>
      </div>
    </div>
  );
}