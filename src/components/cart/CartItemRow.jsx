'use client';

import React from 'react';
import { FiTrash2, FiPlus, FiMinus } from 'react-icons/fi';

const FALLBACK_PRODUCT_IMAGE = '/products/bag-cream.jpg';

export function getCartProductMeta(item) {
  const product =
    item?.productId && typeof item.productId === 'object'
      ? item.productId
      : item?.product || {};

  const id =
    product?._id ||
    product?.id ||
    (typeof item?.productId === 'string' ? item.productId : '');

  const name = product?.name || product?.title || 'Product';
  const price = Number(product?.price ?? item?.price ?? 0);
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

export default function CartItemRow({
  item,
  isBusy,
  onUpdateQuantity,
  onRemoveItem,
  formatMoney,
}) {
  const { id, name, price, image, category } = getCartProductMeta(item);
  const quantity = Number(item?.quantity) || 1;
  const lineTotal = price * quantity;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6E2] shadow-[0_4px_16px_rgba(30,27,46,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <img
          src={image}
          alt={name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="w-20 h-24 rounded-xl object-cover bg-[#F6ECE8] shrink-0 border border-[#EFE6E2]"
        />
        <div className="min-w-0 space-y-1">
          {category && (
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              {category}
            </p>
          )}
          <h2 className="font-serif text-lg text-[#1E1E24] font-normal truncate">
            {name}
          </h2>
          <p className="text-xs text-[#5E5552]">
            Unit Price: {formatMoney(price)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-5">
        <div className="inline-flex items-center rounded-full border border-[#D8CECA] bg-[#FBF6F4] px-1.5 py-1">
          <button
            type="button"
            aria-label={`Decrease quantity of ${name}`}
            disabled={isBusy}
            onClick={() => onUpdateQuantity(id, quantity - 1)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E1E24] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <FiMinus size={13} />
          </button>
          <span className="px-3 text-xs font-semibold text-[#1E1E24] min-w-[2rem] text-center">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase quantity of ${name}`}
            disabled={isBusy}
            onClick={() => onUpdateQuantity(id, quantity + 1)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E1E24] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <FiPlus size={13} />
          </button>
        </div>

        <p className="text-sm font-semibold text-[#1E1E24] min-w-[5.5rem] text-right">
          {formatMoney(lineTotal)}
        </p>

        <button
          type="button"
          aria-label={`Remove ${name} from cart`}
          disabled={isBusy}
          onClick={() => onRemoveItem(id)}
          className="p-2 rounded-lg text-[#6B625F] hover:text-[#9E2A52] hover:bg-[#FDF2F6] transition-colors cursor-pointer disabled:opacity-50"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
}