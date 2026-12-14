'use client';

import React from 'react';
import ProductCard from './ProductCard.jsx';

export default function ProductGrid({
  products = [],
  wishlist = [],
  busyWishlistId = '',
  addingCartId = '',
  justAddedCartId = '',
  onToggleWishlist,
  onAddToCart,
}) {
  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-[#EFE7E4]">
        <p className="text-slate-500 text-sm">
          No products found matching your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {products.map((product, index) => {
        const productId = String(product?.id || product?._id || index);

        return (
          <ProductCard
            key={productId}
            product={product}
            isWished={wishlist.includes(productId)}
            isBusyWishlist={busyWishlistId === productId}
            isAddingCart={addingCartId === productId}
            justAddedCart={justAddedCartId === productId}
            onToggleWishlist={onToggleWishlist}
            onAddToCart={onAddToCart}
          />
        );
      })}
    </div>
  );
}