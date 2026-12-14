'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { FiRefreshCw } from 'react-icons/fi';
import api from '@/services/api.js';
import { fetchProducts as fetchProductsService } from '@/services/productService';
import FilterSidebar from '@/components/shop/Filterheader';
import ProductGrid from '@/components/shop/ProductGrid.jsx';

const DEFAULT_PRICE_LIMIT = 10000;

function extractProductsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function extractWishlistIds(payload) {
  const obj = payload?.wishlist ?? payload?.data ?? payload ?? {};
  const list = Array.isArray(obj?.products)
    ? obj.products
    : Array.isArray(obj?.items)
      ? obj.items
      : Array.isArray(payload?.products)
        ? payload.products
        : [];

  return list
    .map((entry) => {
      if (typeof entry === 'string') return entry;
      return (
        entry?.product?._id ||
        entry?.product?.id ||
        entry?._id ||
        entry?.id ||
        ''
      );
    })
    .filter(Boolean)
    .map(String);
}

function normalizeProduct(item, index) {
  const firstImage = Array.isArray(item.images) ? item.images[0] : null;
  const imageUrl =
    item.image ||
    item.thumbnail ||
    (typeof firstImage === 'string' ? firstImage : firstImage?.url) ||
    '/products/bag-cream.jpg';

  const price = Number(item.price ?? 0);
  const rawOldPrice = Number(item.oldPrice ?? item.compareAtPrice ?? 0);

  return {
    id: String(item._id || item.id || `prod-${index}`),
    title: item.title || item.name || 'Untitled Product',
    category: item.category || 'Bags',
    price: Number.isNaN(price) ? 0 : price,
    oldPrice: Number.isNaN(rawOldPrice) ? 0 : rawOldPrice,
    rating: Number(item.rating ?? 5),
    reviews: Number(item.reviews ?? item.numReviews ?? 24),
    image: imageUrl,
  };
}

export default function ShopCatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [userId, setUserId] = useState('');
  const [authRequiredMsg, setAuthRequiredMsg] = useState('');
  const [actionToast, setActionToast] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(DEFAULT_PRICE_LIMIT);
  const [sortBy, setSortBy] = useState('popularity');

  const [wishlist, setWishlist] = useState([]);
  const [busyWishlistId, setBusyWishlistId] = useState('');
  const [addingCartId, setAddingCartId] = useState('');
  const [justAddedCartId, setJustAddedCartId] = useState('');

  const priceLimit = useMemo(() => {
    if (products.length === 0) return DEFAULT_PRICE_LIMIT;
    const highest = Math.max(...products.map((p) => p.price));
    return Math.max(DEFAULT_PRICE_LIMIT, Math.ceil(highest / 100) * 100);
  }, [products]);

  const loadUserAndWishlist = useCallback(async () => {
    try {
      const authRes = await api.get('/auth/me', {
        withCredentials: true,
        skipErrorLog: true,
      });
      const body = authRes?.data ?? authRes;
      const userObj = body?.user ?? body?.data?.user ?? body?.data ?? body;
      const resolvedId = userObj?._id || userObj?.id || userObj?.userId || '';

      if (!resolvedId) {
        setUserId('');
        setWishlist([]);
        return;
      }

      const idStr = String(resolvedId);
      setUserId(idStr);
      setAuthRequiredMsg('');

      try {
        const wishRes = await api.get(`/wishlist/${idStr}`, {
          withCredentials: true,
          skipErrorLog: true,
        });
        const wishBody = wishRes?.data ?? wishRes;
        setWishlist(extractWishlistIds(wishBody));
      } catch {
        setWishlist([]);
      }
    } catch {
      setUserId('');
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    loadUserAndWishlist();
  }, [loadUserAndWishlist]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchProductsService(searchQuery, selectedCategory);
      const rawList = extractProductsArray(data);
      const normalized = rawList.map(normalizeProduct);
      setProducts(normalized);

      const highestPrice =
        normalized.length > 0
          ? Math.max(...normalized.map((p) => p.price))
          : 0;
      const computedLimit = Math.max(
        DEFAULT_PRICE_LIMIT,
        Math.ceil(highestPrice / 100) * 100
      );
      setMaxPrice(computedLimit);
    } catch (err) {
      console.error('Products API Error:', err?.response?.data || err.message);

      if (!err?.response) {
        setError(
          'Backend server se connect nahi ho pa raha (Network Error). Check karein ke backend chal raha hai aur api.js ka baseURL sahi hai.'
        );
      } else {
        setError(
          err?.response?.data?.message ||
            `Database se products load nahi ho sake (Status: ${err.response.status}).`
        );
      }
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const ensureLoggedInUser = useCallback(async () => {
    if (userId) return userId;

    try {
      const authRes = await api.get('/auth/me', {
        withCredentials: true,
        skipErrorLog: true,
      });
      const body = authRes?.data ?? authRes;
      const userObj = body?.user ?? body?.data?.user ?? body?.data ?? body;
      const resolvedId = userObj?._id || userObj?.id || userObj?.userId || '';

      if (resolvedId) {
        const idStr = String(resolvedId);
        setUserId(idStr);
        setAuthRequiredMsg('');
        return idStr;
      }
    } catch {
      // Login prompt shown below
    }

    setAuthRequiredMsg('Cart aur Wishlist use karne ke liye pehle login karein.');
    return '';
  }, [userId]);

  const toggleWishlist = async (productId) => {
    if (!productId || busyWishlistId) return;

    const activeUserId = await ensureLoggedInUser();
    if (!activeUserId) return;

    const idStr = String(productId);
    setBusyWishlistId(idStr);
    setActionToast('');
    setError('');

    try {
      const res = await api.post(
        '/wishlist/toggle',
        { userId: activeUserId, productId: idStr },
        { withCredentials: true }
      );
      const data = res?.data ?? res;

      if (typeof data?.wishlisted === 'boolean') {
        setWishlist((prev) =>
          data.wishlisted
            ? prev.includes(idStr)
              ? prev
              : [...prev, idStr]
            : prev.filter((item) => item !== idStr)
        );
      } else {
        setWishlist((prev) =>
          prev.includes(idStr)
            ? prev.filter((item) => item !== idStr)
            : [...prev, idStr]
        );
      }

      window.dispatchEvent(new Event('lumiere:bag-updated'));
      if (data?.message) {
        setActionToast(data.message);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Wishlist update nahi ho saki.'
      );
    } finally {
      setBusyWishlistId('');
    }
  };

  const handleAddToCart = async (product) => {
    const productId = String(product?.id || product?._id || '');
    if (!productId || addingCartId) return;

    const activeUserId = await ensureLoggedInUser();
    if (!activeUserId) return;

    setAddingCartId(productId);
    setActionToast('');
    setError('');

    try {
      const res = await api.post(
        '/cart/add',
        { userId: activeUserId, productId, quantity: 1 },
        { withCredentials: true }
      );
      const data = res?.data ?? res;

      setJustAddedCartId(productId);
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      setActionToast(data?.message || `${product.title} bag mein add ho gaya.`);

      setTimeout(() => {
        setJustAddedCartId((curr) => (curr === productId ? '' : curr));
      }, 1600);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Item cart mein add nahi ho saka.'
      );
    } finally {
      setAddingCartId('');
    }
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    maxPrice < priceLimit ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedCategory('All');
    setMaxPrice(priceLimit);
    setSearchQuery('');
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch = product.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase().trim());
        const matchesCategory =
          selectedCategory === 'All' ||
          product.category.toLowerCase() === selectedCategory.toLowerCase();
        const matchesPrice = product.price <= maxPrice;

        return matchesSearch && matchesCategory && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return b.reviews - a.reviews;
      });
  }, [products, searchQuery, selectedCategory, maxPrice, sortBy]);

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-8 px-4 sm:px-6 lg:px-16 font-sans">
      <div className="max-w-8xl mx-auto flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        {/* Sticky Left Sidebar */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto z-10">
          <FilterSidebar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            maxPrice={maxPrice}
            onChangeMaxPrice={setMaxPrice}
            priceLimit={priceLimit}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        </aside>

        {/* Right Main Content */}
        <div className="flex-1 w-full min-w-0">
          {authRequiredMsg && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-white border border-[#F3D0DC] text-xs sm:text-sm text-[#1E1E24] flex items-center justify-between gap-4">
              <span>{authRequiredMsg}</span>
              <Link
                href="/login"
                className="px-4 py-1.5 rounded-full bg-[#E15B88] text-white text-xs font-medium shrink-0 hover:opacity-95"
              >
                Login
              </Link>
            </div>
          )}

          {actionToast && !error && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-white border border-[#EAE0DC] text-xs text-[#4E4644]">
              {actionToast}
            </div>
          )}

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
              <span>{error}</span>
              <button
                type="button"
                onClick={loadProducts}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#9E3456] font-semibold border border-[#F5C6D6] hover:bg-[#FCE7F3] shrink-0 cursor-pointer"
              >
                <FiRefreshCw size={13} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(8)].map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-3.5 border border-[#EFE7E4] animate-pulse"
                >
                  <div className="aspect-[4/4.3] w-full rounded-xl bg-[#F3EAE7] mb-3.5" />
                  <div className="h-4 w-3/4 bg-[#F3EAE7] rounded mb-2" />
                  <div className="h-4 w-1/2 bg-[#F3EAE7] rounded" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid
              products={filteredProducts}
              wishlist={wishlist}
              busyWishlistId={busyWishlistId}
              addingCartId={addingCartId}
              justAddedCartId={justAddedCartId}
              onToggleWishlist={toggleWishlist}
              onAddToCart={handleAddToCart}
            />
          )}
        </div>
      </div>
    </section>
  );
}