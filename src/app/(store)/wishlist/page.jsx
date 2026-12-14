'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import {
  fetchCurrentWishlistUser,
  fetchUserWishlist,
  removeWishlistItem,
  moveWishlistItemToCart,
} from '@/services/wishlistServices.js';
import WishlistItemCard, {
  getWishlistProductMeta,
} from '@/components/wishlist/WishlistItemCard.jsx';
import WishlistEmptyState from '@/components/wishlist/WishlistEmptyState.jsx';

function extractWishlistProducts(payload) {
  const obj = payload?.wishlist ?? payload?.data ?? payload ?? {};
  if (Array.isArray(obj?.products)) return obj.products;
  if (Array.isArray(obj?.items)) return obj.items;
  if (Array.isArray(payload?.products)) return payload.products;
  return [];
}

function isAuthError(err) {
  const status = err?.status ?? err?.response?.status;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 401 ||
    status === 403 ||
    msg.includes('no token') ||
    msg.includes('access denied') ||
    msg.includes('unauthorized')
  );
}

export default function WishlistPage() {
  const isMountedRef = useRef(true);

  const [userId, setUserId] = useState('');
  const [authStatus, setAuthStatus] = useState('checking'); // 'checking' | 'authenticated' | 'unauthenticated' | 'error'
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyProductId, setBusyProductId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadUserAndWishlist = useCallback(async () => {
    if (!isMountedRef.current) return;
    setLoading(true);
    setErrorMsg('');
    setAuthStatus('checking');

    try {
      const user = await fetchCurrentWishlistUser();
      const resolvedId = String(
        user?._id || user?.id || user?.userId || ''
      );

      if (!isMountedRef.current) return;

      if (!resolvedId) {
        setUserId('');
        setWishlistItems([]);
        setAuthStatus('unauthenticated');
        setLoading(false);
        return;
      }

      setUserId(resolvedId);
      setAuthStatus('authenticated');

      const data = await fetchUserWishlist(resolvedId);
      if (!isMountedRef.current) return;
      setWishlistItems(extractWishlistProducts(data));
    } catch (err) {
      if (!isMountedRef.current) return;

      if (isAuthError(err)) {
        setUserId('');
        setWishlistItems([]);
        setAuthStatus('unauthenticated');
      } else {
        setAuthStatus('error');
        setErrorMsg(
          err?.message || 'Unable to verify session or load wishlist from server.'
        );
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadUserAndWishlist();
  }, [loadUserAndWishlist]);

  const handleRemove = async (productId) => {
    if (!userId || !productId || busyProductId) return;

    setBusyProductId(productId);
    setErrorMsg('');
    setNoticeMsg('');

    try {
      const data = await removeWishlistItem({ userId, productId });
      const updated = extractWishlistProducts(data);

      if (!isMountedRef.current) return;

      if (Array.isArray(updated) && (data?.wishlist || data?.data?.wishlist)) {
        setWishlistItems(updated);
      } else {
        setWishlistItems((prev) =>
          prev.filter((item) => getWishlistProductMeta(item).id !== productId)
        );
      }

      window.dispatchEvent(new Event('lumiere:bag-updated'));
      if (data?.message) setNoticeMsg(data.message);
    } catch (err) {
      if (!isMountedRef.current) return;
      if (isAuthError(err)) {
        setUserId('');
        setWishlistItems([]);
        setAuthStatus('unauthenticated');
      } else {
        setErrorMsg(err?.message || 'Failed to remove item from wishlist.');
      }
    } finally {
      if (isMountedRef.current) {
        setBusyProductId('');
      }
    }
  };

  const handleMoveToBag = async (productId) => {
    if (!userId || !productId || busyProductId) return;

    setBusyProductId(productId);
    setErrorMsg('');
    setNoticeMsg('');

    try {
      await moveWishlistItemToCart({ userId, productId, quantity: 1 });
      if (!isMountedRef.current) return;

      setWishlistItems((prev) =>
        prev.filter((item) => getWishlistProductMeta(item).id !== productId)
      );
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      setNoticeMsg('Item moved to your shopping bag.');
    } catch (err) {
      if (!isMountedRef.current) return;
      if (isAuthError(err)) {
        setUserId('');
        setWishlistItems([]);
        setAuthStatus('unauthenticated');
      } else {
        setErrorMsg(err?.message || 'Failed to move item to bag.');
      }
    } finally {
      if (isMountedRef.current) {
        setBusyProductId('');
      }
    }
  };

  const formatMoney = (amount) =>
    Number(amount || 0).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-5 px-4 sm:px-6 lg:px-16 font-sans">
      <div className="max-w-8xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-[34px] text-[#1E1E24] font-normal">
              My Wishlist
            </h1>
            {!loading && authStatus === 'authenticated' && (
              <p className="text-xs sm:text-sm text-[#5E5552] mt-1">
                {wishlistItems.length}{' '}
                {wishlistItems.length === 1 ? 'saved item' : 'saved items'}
              </p>
            )}
          </div>

          {authStatus === 'authenticated' && (
            <button
              type="button"
              onClick={loadUserAndWishlist}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E5DBD7] text-xs font-medium text-[#1E1E24] hover:border-[#9E2A52] transition-colors cursor-pointer disabled:opacity-60"
            >
              <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={loadUserAndWishlist}
              className="px-3 py-1 rounded-lg bg-white border border-[#F5C6D6] text-xs font-semibold text-[#9E3456] shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {noticeMsg && !errorMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-white border border-[#EAE0DC] text-xs text-[#4E4644]">
            {noticeMsg}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="h-72 bg-white rounded-2xl border border-[#EFE6E2]"
              />
            ))}
          </div>
        )}

        {!loading && authStatus === 'unauthenticated' && (
          <WishlistEmptyState mode="unauthenticated" />
        )}

        {!loading &&
          authStatus === 'authenticated' &&
          wishlistItems.length === 0 &&
          !errorMsg && <WishlistEmptyState mode="empty" />}

        {!loading &&
          authStatus === 'authenticated' &&
          wishlistItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistItems.map((item, index) => {
                const { id } = getWishlistProductMeta(item);
                return (
                  <WishlistItemCard
                    key={id || index}
                    item={item}
                    isBusy={busyProductId === id}
                    onRemove={handleRemove}
                    onMoveToBag={handleMoveToBag}
                    formatMoney={formatMoney}
                  />
                );
              })}
            </div>
          )}
      </div>
    </section>
  );
}