'use client';

import React from 'react';
import Link from 'next/link';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

const FALLBACK_PRODUCT_IMAGE = '/products/bag-cream.jpg';

export function getWishlistProductMeta(entry) {
  const product =
    entry?.product && typeof entry.product === 'object'
      ? entry.product
      : entry && typeof entry === 'object' && (entry.name || entry.title || entry.price !== undefined)
        ? entry
        : {};

  const id =
    product?._id ||
    product?.id ||
    (typeof entry === 'string' ? entry : '');

  const name = product?.name || product?.title || 'Product';
  const price = Number(product?.price ?? entry?.price ?? 0);
  const image =
    product?.image ||
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    FALLBACK_PRODUCT_IMAGE;
  const category =
    typeof product?.category === 'string'
      ? product.category
      : product?.category?.name || '';

  return { id, name, price, image, category };
}

export default function WishlistItemCard({
  item,
  isBusy,
  onRemove,
  onMoveToBag,
  formatMoney,
}) {
  const { id, name, price, image, category } = getWishlistProductMeta(item);

  return (
    <div className="bg-white rounded-2xl p-4 border border-[#EFE6E2] shadow-[0_4px_16px_rgba(30,27,46,0.03)] flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <Link href={id ? `/products/${id}` : '/shop'} className="block overflow-hidden rounded-xl bg-[#F6ECE8] border border-[#EFE6E2]">
          <img
            src={image}
            alt={name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="w-full h-52 object-cover hover:scale-105 transition-transform duration-300"
          />
        </Link>

        <div className="space-y-1">
          {category && (
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              {category}
            </p>
          )}
          <h2 className="font-serif text-lg text-[#1E1E24] font-normal truncate">
            {name}
          </h2>
          <p className="text-sm font-semibold text-[#1E1E24]">
            {formatMoney(price)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[#F4ECE8]">
        <button
          type="button"
          disabled={isBusy || !id}
          onClick={() => onMoveToBag(id)}
          style={{
            background: 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="flex-1 rounded-full py-2.5 px-4 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(163,28,84,0.2)] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
        >
          <FiShoppingBag size={14} />
          <span>Move to Bag</span>
        </button>

        <button
          type="button"
          aria-label={`Remove ${name} from wishlist`}
          disabled={isBusy || !id}
          onClick={() => onRemove(id)}
          className="p-2.5 rounded-full border border-[#E5DBD7] text-[#6B625F] hover:text-[#9E2A52] hover:bg-[#FDF2F6] transition-colors cursor-pointer disabled:opacity-50"
        >
          <FiTrash2 size={15} />
        </button>
      </div>
    </div>
  );
}