'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import API from '@/services/api';
import { fetchProducts as fetchProductsService } from '@/services/productService';
import NewArrivalHero from '@/components/new-arrivals/NewArrivalHero';
import NewArrivalFilters from '@/components/new-arrivals/NewArrivalFilters';
import NewArrivalGrid from '@/components/new-arrivals/NewArrivalGrid';

const MAX_RECENT_DAYS = 3;
const THREE_DAYS_MS = MAX_RECENT_DAYS * 24 * 60 * 60 * 1000;

function extractProductsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function extractUserId(payload) {
  const userObj =
    payload?.data?.user ||
    payload?.user ||
    (payload?.data && typeof payload.data === 'object' ? payload.data : null) ||
    payload;

  const rawId = userObj?._id || userObj?.id || userObj?.userId || '';
  return rawId ? String(rawId) : '';
}

function extractWishlistIds(payload) {
  const rawList =
    payload?.wishlist?.items ||
    payload?.wishlist?.products ||
    payload?.wishlist ||
    payload?.data?.wishlist?.items ||
    payload?.data?.wishlist ||
    payload?.data?.items ||
    (Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []);

  if (!Array.isArray(rawList)) return [];

  const ids = rawList
    .map((entry) => {
      if (typeof entry === 'string' || typeof entry === 'number') {
        return String(entry);
      }
      const prod =
        entry?.product && typeof entry.product === 'object' ? entry.product : entry;
      return String(prod?._id || prod?.id || entry?.productId || '');
    })
    .filter(Boolean);

  return Array.from(new Set(ids));
}

function getUploadedTimestamp(item) {
  const rawDate = item?.createdAt || item?.uploadedAt || item?.updatedAt;
  if (!rawDate) return null;

  const parsed = Date.parse(rawDate);
  return Number.isNaN(parsed) ? null : parsed;
}

function isUploadedWithinLastThreeDays(timestamp, nowMs) {
  if (timestamp === null || typeof nowMs !== 'number') return false;
  const ageMs = nowMs - timestamp;
  return ageMs >= 0 && ageMs <= THREE_DAYS_MS;
}

function normalizeNewArrival(item, index) {
  const firstImage = Array.isArray(item.images) ? item.images[0] : null;
  const imageUrl =
    item.image ||
    item.thumbnail ||
    (typeof firstImage === 'string' ? firstImage : firstImage?.url) ||
    '/products/bag-cream.jpg';

  const price = Number(item.price ?? 0);
  const oldPrice = Number(item.oldPrice ?? item.compareAtPrice ?? 0);
  const timestamp = getUploadedTimestamp(item);
  const resolvedId = String(item._id || item.id || `arrival-${index}`);

  return {
    id: resolvedId,
    _id: item._id || resolvedId,
    title: item.title || item.name || 'Untitled Product',
    category: item.category || 'Bags',
    price: Number.isNaN(price) ? 0 : price,
    oldPrice: Number.isNaN(oldPrice) ? 0 : oldPrice,
    rating: Number(item.rating ?? 5),
    reviews: Number(item.reviews ?? item.numReviews ?? 0),
    isNew: true,
    timestamp,
    image: imageUrl,
  };
}

export default function NewArrivalPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlistError, setWishlistError] = useState('');
  const [nowMs, setNowMs] = useState(null);

  const [userId, setUserId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All New');
  const [sortBy, setSortBy] = useState('newest');
  const [wishlist, setWishlist] = useState([]);
  const [pendingWishlistIds, setPendingWishlistIds] = useState([]);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const fetchWishlistByUserId = useCallback(async (targetUserId) => {
    if (!targetUserId) {
      setWishlist([]);
      return;
    }

    try {
      const res = await API.get(
        `/wishlist/${encodeURIComponent(String(targetUserId))}`,
        {
          withCredentials: true,
          skipAuthToast: true,
        }
      );
      setWishlist(extractWishlistIds(res));
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403 || status === 404) {
        setWishlist([]);
      }
    }
  }, []);

  const loadCurrentUserAndWishlist = useCallback(async () => {
    try {
      const meRes = await API.get('/auth/me', {
        withCredentials: true,
        skipAuthToast: true,
      });
      const resolvedUserId = extractUserId(meRes);
      setUserId(resolvedUserId);

      if (resolvedUserId) {
        await fetchWishlistByUserId(resolvedUserId);
      } else {
        setWishlist([]);
      }
    } catch {
      setUserId('');
      setWishlist([]);
    }
  }, [fetchWishlistByUserId]);

  useEffect(() => {
    loadCurrentUserAndWishlist();
  }, [loadCurrentUserAndWishlist]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleWishlistSync = () => {
      if (userId) {
        fetchWishlistByUserId(userId);
      } else {
        loadCurrentUserAndWishlist();
      }
    };
    window.addEventListener('lumiere:wishlist-updated', handleWishlistSync);
    return () => {
      window.removeEventListener('lumiere:wishlist-updated', handleWishlistSync);
    };
  }, [userId, fetchWishlistByUserId, loadCurrentUserAndWishlist]);

  const loadRecentProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const categoryParam =
        selectedCategory === 'All New' ? 'All' : selectedCategory;
      const data = await fetchProductsService('', categoryParam);
      const rawList = extractProductsArray(data);
      const normalized = rawList.map(normalizeNewArrival);

      setProducts(normalized);
    } catch (err) {
      console.error('New Arrivals API Error:', err?.response?.data || err.message);

      if (!err?.response) {
        setError(
          'Backend server se connect nahi ho pa raha (Network Error). Check karein ke backend chal raha hai.'
        );
      } else {
        setError(
          err?.response?.data?.message ||
            `New arrivals load nahi ho sake (Status: ${err.response.status}).`
        );
      }
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadRecentProducts();
  }, [loadRecentProducts]);

  const toggleWishlist = useCallback(
    async (productOrId) => {
      const targetProductId =
        typeof productOrId === 'string' || typeof productOrId === 'number'
          ? String(productOrId)
          : String(productOrId?._id ?? productOrId?.id ?? '');

      if (!targetProductId || pendingWishlistIds.includes(targetProductId)) return;

      setWishlistError('');

      let activeUserId = userId;
      if (!activeUserId) {
        try {
          const meRes = await API.get('/auth/me', {
            withCredentials: true,
            skipAuthToast: true,
          });
          activeUserId = extractUserId(meRes);
          if (activeUserId) {
            setUserId(activeUserId);
          }
        } catch {
          activeUserId = '';
        }
      }

      if (!activeUserId) {
        setWishlistError('Please sign in first to add or remove wishlist items.');
        return;
      }

      const alreadyWished = wishlist.includes(targetProductId);

      // Optimistic update
      setWishlist((prev) =>
        alreadyWished
          ? prev.filter((item) => item !== targetProductId)
          : Array.from(new Set([...prev, targetProductId]))
      );
      setPendingWishlistIds((prev) => [...prev, targetProductId]);

      try {
        let res;
        try {
          res = await API.post(
            '/wishlist/toggle',
            { userId: activeUserId, productId: targetProductId },
            { withCredentials: true }
          );
        } catch (toggleErr) {
          if (toggleErr?.response?.status === 404) {
            const endpoint = alreadyWished ? '/wishlist/remove' : '/wishlist/add';
            res = await API.post(
              endpoint,
              { userId: activeUserId, productId: targetProductId },
              { withCredentials: true }
            );
          } else {
            throw toggleErr;
          }
        }

        const serverIds = extractWishlistIds(res);
        if (
          serverIds.length > 0 ||
          Array.isArray(res?.wishlist) ||
          Array.isArray(res?.data?.wishlist)
        ) {
          setWishlist(serverIds);
        } else {
          await fetchWishlistByUserId(activeUserId);
        }

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('lumiere:wishlist-updated'));
        }
      } catch (err) {
        // Revert on error
        setWishlist((prev) =>
          alreadyWished
            ? Array.from(new Set([...prev, targetProductId]))
            : prev.filter((item) => item !== targetProductId)
        );

        const status = err?.response?.status;
        if (status === 401) {
          setWishlistError('Please sign in first to save items to your wishlist.');
        } else {
          setWishlistError(
            err?.response?.data?.message ||
              err?.message ||
              'Failed to update wishlist. Please try again.'
          );
        }
      } finally {
        setPendingWishlistIds((prev) => prev.filter((id) => id !== targetProductId));
      }
    },
    [userId, wishlist, pendingWishlistIds, fetchWishlistByUserId]
  );

  const visibleProducts = useMemo(() => {
    if (nowMs === null) return [];

    const filtered = products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All New' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const withinThreeDays = isUploadedWithinLastThreeDays(
        item.timestamp,
        nowMs
      );
      return matchesCategory && withinThreeDays;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'popular') return b.reviews - a.reviews;
      return (b.timestamp ?? 0) - (a.timestamp ?? 0);
    });
  }, [products, selectedCategory, sortBy, nowMs]);

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-7 px-4 sm:px-6 lg:px-16 font-sans">
      <div className="max-w-8xl mx-auto space-y-6">
        <NewArrivalHero />

        <NewArrivalFilters
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {wishlistError && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456]">
            {wishlistError}
          </div>
        )}

        {error && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadRecentProducts}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#9E3456] font-semibold border border-[#F5C6D6] hover:bg-[#FCE7F3] shrink-0 cursor-pointer"
            >
              <FiRefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <NewArrivalGrid
          products={visibleProducts}
          loading={loading || nowMs === null}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
        />
      </div>
    </section>
  );
}