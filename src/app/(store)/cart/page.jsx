'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import {
  fetchCurrentUser,
  fetchUserCart,
  updateCartItemQuantity,
  removeCartItem,
} from '@/services/cartServices.js';
import CartItemRow, { getCartProductMeta } from '@/components/cart/CartItemRow.jsx';
import CartSummaryCard from '@/components/cart/CartSummaryCard.jsx';
import CartEmptyState from '@/components/cart/CartEmptyState.jsx';

export default function CartPage() {
  const [userId, setUserId] = useState('');
  const [authStatus, setAuthStatus] = useState('checking'); // 'checking' | 'authenticated' | 'unauthenticated' | 'error'
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyProductId, setBusyProductId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  const loadUserAndCart = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    setAuthStatus('checking');

    try {
      const user = await fetchCurrentUser();
      const resolvedId = user?._id || user?.id || user?.userId || '';

      if (!resolvedId) {
        setUserId('');
        setCartItems([]);
        setAuthStatus('unauthenticated');
        setLoading(false);
        return;
      }

      setUserId(resolvedId);
      setAuthStatus('authenticated');

      const data = await fetchUserCart(resolvedId);
      const items = Array.isArray(data?.cart?.items)
        ? data.cart.items
        : Array.isArray(data?.items)
          ? data.items
          : [];
      setCartItems(items);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        setUserId('');
        setCartItems([]);
        setAuthStatus('unauthenticated');
      } else {
        setAuthStatus('error');
        setErrorMsg(
          err?.message ||
            'Could not verify session cookie or load cart from the server.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserAndCart();
  }, [loadUserAndCart]);

  const handleUpdateQuantity = async (productId, nextQuantity) => {
    if (!userId || !productId || busyProductId) return;

    setBusyProductId(productId);
    setErrorMsg('');
    setActionNotice('');

    try {
      const data = await updateCartItemQuantity({
        userId,
        productId,
        quantity: nextQuantity,
      });

      const updatedItems = Array.isArray(data?.cart?.items)
        ? data.cart.items
        : Array.isArray(data?.items)
          ? data.items
          : null;

      if (updatedItems) {
        setCartItems(updatedItems);
      } else {
        await loadUserAndCart();
      }

      if (data?.message) {
        setActionNotice(data.message);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update item quantity.');
    } finally {
      setBusyProductId('');
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!userId || !productId || busyProductId) return;

    setBusyProductId(productId);
    setErrorMsg('');
    setActionNotice('');

    try {
      const data = await removeCartItem({ userId, productId });

      const updatedItems = Array.isArray(data?.cart?.items)
        ? data.cart.items
        : Array.isArray(data?.items)
          ? data.items
          : null;

      if (updatedItems) {
        setCartItems(updatedItems);
      } else {
        setCartItems((prev) =>
          prev.filter((item) => getCartProductMeta(item).id !== productId)
        );
      }

      if (data?.message) {
        setActionNotice(data.message);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to remove item from cart.');
    } finally {
      setBusyProductId('');
    }
  };

  const totalCount = cartItems.reduce(
    (sum, item) => sum + (Number(item?.quantity) || 0),
    0
  );

  const subtotal = cartItems.reduce((sum, item) => {
    const { price } = getCartProductMeta(item);
    const qty = Number(item?.quantity) || 0;
    return sum + price * qty;
  }, 0);

  const formatMoney = (amount) =>
    Number(amount || 0).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-5 px-4 sm:px-6 lg:px-18 font-sans">
      <div className="max-w-8xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-[34px] text-[#1E1E24] font-normal">
              Shopping Bag
            </h1>
            {!loading && authStatus === 'authenticated' && (
              <p className="text-xs sm:text-sm text-[#5E5552] mt-1">
                {totalCount} {totalCount === 1 ? 'item' : 'items'} in your bag
              </p>
            )}
          </div>

          {authStatus === 'authenticated' && (
            <button
              type="button"
              onClick={loadUserAndCart}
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
              onClick={loadUserAndCart}
              className="px-3 py-1 rounded-lg bg-white border border-[#F5C6D6] text-xs font-semibold text-[#9E3456] shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {actionNotice && !errorMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-white border border-[#EAE0DC] text-xs text-[#4E4644]">
            {actionNotice}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-8 space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 bg-white rounded-2xl border border-[#EFE6E2]"
                />
              ))}
            </div>
            <div className="lg:col-span-4 h-64 bg-white rounded-2xl border border-[#EFE6E2]" />
          </div>
        )}

        {!loading && authStatus === 'unauthenticated' && (
          <CartEmptyState mode="unauthenticated" />
        )}

        {!loading && authStatus === 'authenticated' && cartItems.length === 0 && !errorMsg && (
          <CartEmptyState mode="empty" />
        )}

        {!loading && authStatus === 'authenticated' && cartItems.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item, index) => {
                const { id } = getCartProductMeta(item);
                return (
                  <CartItemRow
                    key={id || index}
                    item={item}
                    isBusy={busyProductId === id}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={handleRemoveItem}
                    formatMoney={formatMoney}
                  />
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <CartSummaryCard
                totalCount={totalCount}
                subtotal={subtotal}
                formatMoney={formatMoney}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}