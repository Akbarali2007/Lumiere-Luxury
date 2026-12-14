'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiHeart, FiShoppingBag, FiCheck } from 'react-icons/fi';
import { FaHeart, FaStar } from 'react-icons/fa';
import api from '@/services/api.js';

const FALLBACK_IMAGE = '/products/bag-cream.jpg';

export default function ProductCard({
  product,
  isWished = false,
  isBusyWishlist = false,
  isAddingCart = false,
  justAddedCart = false,
  onToggleWishlist,
  onAddToCart,
  basePath = '/products',
}) {
  const [imgSrc, setImgSrc] = useState(product?.image || FALLBACK_IMAGE);
  const [localAdding, setLocalAdding] = useState(false);
  const [localAdded, setLocalAdded] = useState(false);

  useEffect(() => {
    setImgSrc(product?.image || FALLBACK_IMAGE);
  }, [product?.image]);

  if (!product) return null;

  const productId = String(product?._id || product?.id || '');
  const productHref = productId
    ? `${basePath}/${encodeURIComponent(productId)}`
    : '/shop';

  const price = Number(product.price);
  const safePrice = Number.isNaN(price) ? 0 : price;

  const oldPrice = Number(product.oldPrice);
  const safeOldPrice = Number.isNaN(oldPrice) ? 0 : oldPrice;

  const reviews = Number(product.reviews);
  const safeReviews = Number.isNaN(reviews) ? 0 : reviews;

  const addingState = Boolean(isAddingCart || localAdding);
  const addedState = Boolean(justAddedCart || localAdded);

  const handleCartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!productId || addingState) return;

    if (typeof onAddToCart === 'function') {
      await onAddToCart(product);
      return;
    }

    setLocalAdding(true);
    try {
      const authRes = await api.get('/auth/me', { withCredentials: true });
      const body = authRes?.data ?? authRes;
      const userObj = body?.user ?? body?.data?.user ?? body?.data ?? body;
      const userId = userObj?._id || userObj?.id || userObj?.userId || '';

      if (!userId) return;

      await api.post(
        '/cart/add',
        { userId: String(userId), productId, quantity: 1 },
        { withCredentials: true }
      );

      setLocalAdded(true);
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      setTimeout(() => setLocalAdded(false), 1600);
    } catch (err) {
      console.error('Add to cart error:', err);
    } finally {
      setLocalAdding(false);
    }
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!productId) return;
    onToggleWishlist?.(productId);
  };

  return (
    <div className="bg-white rounded-2xl p-3.5 border border-[#EFE7E4] shadow-[0_4px_18px_rgba(30,27,46,0.03)] hover:shadow-[0_10px_28px_rgba(30,27,46,0.07)] transition-all duration-200 group flex flex-col">
      {/* Product Image Box (Clickable to Single Product Page) */}
      <div className="relative aspect-[4/4.3] w-full rounded-xl bg-[#F3EAE7] overflow-hidden mb-3.5">
        <Link href={productHref} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={product.title || 'Product'}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Top-Right Wishlist Heart */}
        <button
          type="button"
          disabled={isBusyWishlist}
          onClick={handleWishlistClick}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#9E4770] hover:bg-white transition-colors cursor-pointer disabled:opacity-50 shadow-xs z-10"
        >
          {isWished ? (
            <FaHeart size={13} className="text-[#C94A74]" />
          ) : (
            <FiHeart size={14} />
          )}
        </button>
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between px-0.5 gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link href={productHref} className="min-w-0 flex-1">
              <h4 className="text-[13.5px] font-bold text-[#1E1E24] hover:text-[#C94A74] transition-colors leading-snug line-clamp-1">
                {product.title || 'Untitled Product'}
              </h4>
            </Link>
            <button
              type="button"
              disabled={isBusyWishlist}
              onClick={handleWishlistClick}
              aria-label="Toggle favorite"
              className="text-slate-400 hover:text-[#C94A74] shrink-0 mt-0.5 cursor-pointer disabled:opacity-50"
            >
              {isWished ? (
                <FaHeart size={13} className="text-[#C94A74]" />
              ) : (
                <FiHeart size={14} />
              )}
            </button>
          </div>

          {/* Clickable Price & Rating area to Single Product Page */}
          <Link href={productHref} className="block">
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm font-bold text-[#1E1E24]">
                ${safePrice.toFixed(2)}
              </span>
              {safeOldPrice > safePrice && (
                <span className="text-xs text-slate-400 line-through">
                  ${safeOldPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 mt-1.5">
              <div className="flex items-center gap-0.5 text-[#E5A93C]">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} size={11} />
                ))}
              </div>
              <span className="text-[11px] text-slate-400 ml-0.5">
                ({safeReviews})
              </span>
            </div>
          </Link>
        </div>

        {/* Working Add to Cart Button */}
        <button
          type="button"
          disabled={addingState}
          onClick={handleCartClick}
          style={{
            background: addedState
              ? '#1E1E24'
              : 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="w-full rounded-full py-2 px-3.5 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(163,28,84,0.2)] hover:opacity-95 transition-all cursor-pointer disabled:opacity-60 relative z-10"
        >
          {addedState ? (
            <>
              <FiCheck size={14} />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <FiShoppingBag size={14} />
              <span>{addingState ? 'Adding...' : 'Add to Cart'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}