'use client';

import React, { useState } from 'react';
import { FiMinus, FiPlus, FiHeart, FiChevronDown } from 'react-icons/fi';
import { FaHeart, FaStar } from 'react-icons/fa';

const COLOR_SWATCHES = [
  { name: 'Blush Pink', hex: '#D9A7A0' },
  { name: 'Warm Taupe', hex: '#A9927D' },
  { name: 'Classic Beige', hex: '#E6D6C3' },
];

export default function ProductInfoPanel({
  product,
  quantity,
  onChangeQuantity,
  isWished,
  isBusyWishlist,
  isAddingCart,
  justAddedCart,
  isBuyingNow,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  selectedColor,
  onSelectColor,
}) {
  const [openSection, setOpenSection] = useState('details');

  const price = Number(product?.price ?? 0);
  const oldPrice = Number(product?.oldPrice ?? 0);
  const reviews = Number(product?.reviews ?? 124);
  const stock =
    product?.stock !== undefined && product?.stock !== null
      ? Number(product.stock)
      : null;
  const isOutOfStock = stock !== null && stock <= 0;

  const hasDiscount = oldPrice > price && price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  const toggleAccordion = (key) => {
    setOpenSection((prev) => (prev === key ? '' : key));
  };

  const accordions = [
    {
      id: 'details',
      title: 'Product Details',
      content:
        product?.description ||
        'Crafted for everyday elegance with structured compartments, soft-touch lining, and signature Lumière hardware.',
    },
    {
      id: 'dimensions',
      title: 'Dimensions & Care',
      content:
        product?.materials ||
        'Structured silhouette with detachable strap. Wipe gently with a soft, dry cloth and store away from direct sunlight.',
    },
    {
      id: 'shipping',
      title: 'Shipping & Returns',
      content:
        'Fast dispatch with order tracking, free shipping on orders over $50, and easy returns within 7 days.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Title */}
      <h1 className="font-serif text-[32px] sm:text-[38px] text-[#1E1E24] font-normal leading-[1.15]">
        {product?.title || 'Untitled Product'}
      </h1>

      {/* Rating Stars + Reviews */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 text-[#E5A93C]">
          {[...Array(5)].map((_, idx) => (
            <FaStar key={idx} size={13} />
          ))}
        </div>
        <span className="text-xs text-[#6B625F]">({reviews} Reviews)</span>
      </div>

      {/* Price + Strikethrough + Save % Pill */}
      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
        <span className="text-[22px] sm:text-[24px] font-bold text-[#1E1E24]">
          ${price.toFixed(2)}
        </span>
        {hasDiscount && (
          <>
            <span className="text-sm text-[#9A908C] line-through">
              ${oldPrice.toFixed(2)}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FCE8EE] text-[#C83E6B] text-[11px] font-semibold">
              Save {discountPercent}%
            </span>
          </>
        )}
      </div>

      Short Description
      {product?.description && (
        <p className="text-xs sm:text-[13px] text-[#5E5552] leading-relaxed">
          {product.description}
        </p>
      )}


      {/* Quantity + Add to Cart + Buy Now + Heart Row */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-1.5">
        {/* Pill Stepper (- 1 +) */}
        <div className="inline-flex items-center justify-between rounded-full border border-[#D8CECA] bg-white px-2.5 py-1.5 h-10 shrink-0">
          <button
            type="button"
            disabled={quantity <= 1 || isAddingCart || isBuyingNow}
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            aria-label="Decrease quantity"
            className="w-6 h-6 rounded-full flex items-center justify-center text-[#1E1E24] hover:bg-[#FBF6F4] cursor-pointer disabled:opacity-40"
          >
            <FiMinus size={12} />
          </button>
          <span className="px-3 text-xs font-semibold text-[#1E1E24]">
            {quantity}
          </span>
          <button
            type="button"
            disabled={
              isAddingCart ||
              isBuyingNow ||
              (stock !== null && quantity >= stock)
            }
            onClick={() => onChangeQuantity(quantity + 1)}
            aria-label="Increase quantity"
            className="w-6 h-6 rounded-full flex items-center justify-center text-[#1E1E24] hover:bg-[#FBF6F4] cursor-pointer disabled:opacity-40"
          >
            <FiPlus size={12} />
          </button>
        </div>

        {/* Add to Cart Pill */}
        <button
          type="button"
          disabled={isOutOfStock || isAddingCart || isBuyingNow}
          onClick={onAddToCart}
          style={{
            background: justAddedCart
              ? '#1E1E24'
              : 'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
          }}
          className="flex-1 h-10 rounded-full px-5 text-white text-xs font-medium inline-flex items-center justify-center shadow-[0_4px_14px_rgba(180,32,86,0.22)] hover:opacity-95 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {justAddedCart
            ? 'Added to Cart'
            : isAddingCart
              ? 'Adding...'
              : 'Add to Cart'}
        </button>

        {/* Buy Now Dark Pill */}
        <button
          type="button"
          disabled={isOutOfStock || isAddingCart || isBuyingNow}
          onClick={onBuyNow}
          className="h-10 rounded-full px-5 bg-[#2A2930] hover:bg-[#1E1E24] text-white text-xs font-medium inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {isBuyingNow ? 'Processing...' : 'Buy Now'}
        </button>

        {/* Circular Wishlist Heart */}
        <button
          type="button"
          disabled={isBusyWishlist}
          onClick={onToggleWishlist}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="w-10 h-10 rounded-full bg-white border border-[#E5DBD7] flex items-center justify-center text-[#2A2930] hover:border-[#D82B6A] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isWished ? (
            <FaHeart size={15} className="text-[#D82B6A]" />
          ) : (
            <FiHeart size={16} />
          )}
        </button>
      </div>

      {/* Inline Accordion Tabs Row */}
      <div className="pt-2 border-b border-[#EAE0DC]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5">
          {accordions.map((item) => {
            const isOpen = openSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAccordion(item.id)}
                className={`inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
                  isOpen
                    ? 'text-[#1E1E24] font-semibold'
                    : 'text-[#5E5552] hover:text-[#1E1E24]'
                }`}
              >
                <span>{item.title}</span>
                <FiChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            );
          })}
        </div>

        {openSection && (
          <div className="pb-3 text-xs text-[#5E5552] leading-relaxed">
            {accordions.find((a) => a.id === openSection)?.content}
          </div>
        )}
      </div>
    </div>
  );
}