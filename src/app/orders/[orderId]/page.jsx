'use client';

import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import api from '@/services/api.js';
import OrderDetailsHeader from '@/components/orders/OrderDetailsHeader';
import OrderAddressPaymentGrid from '@/components/orders/OrderAddressPaymentGrid';
import OrderItemsCard from '@/components/orders/OrderItemsCard';
import ShipmentTrackingCard from '@/components/orders/ShipmentTrackingCard';
import OrderTotalsCard from '@/components/orders/OrderTotalsCard';

function normalizeOrder(raw, fallbackId = '') {
  if (!raw || typeof raw !== 'object') return null;

  const ord = raw?.order ?? raw?.data?.order ?? raw;
  const fullId = String(
    ord?._id || ord?.id || ord?.orderId || fallbackId || ''
  );
  const shortNumber = fullId ? fullId.slice(-5).toUpperCase() : '10384';

  const rawItems = Array.isArray(ord?.items) ? ord.items : [];
  const items = rawItems.map((it, idx) => {
    const qty = Math.max(1, Number(it?.quantity) || 1);
    const price = Number(it?.price) || 0;
    const itemSubtotal =
      Number(it?.subtotal) || Number((qty * price).toFixed(2));
    return {
      id: String(it?._id || it?.productId || idx),
      title: it?.title || it?.name || 'Product',
      image: it?.image || '',
      size: it?.size || '',
      color: it?.color || '',
      quantity: qty,
      price,
      subtotal: itemSubtotal,
    };
  });

  const computedSubtotal =
    Number(ord?.subtotal) ||
    items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const shippingCost = Number(ord?.shippingCost ?? 0) || 0;
  const tax =
    Number(ord?.tax) ||
    (computedSubtotal > 0 ? Number((computedSubtotal * 0.08).toFixed(2)) : 0);
  const totalAmount =
    Number(ord?.totalAmount) ||
    Number((computedSubtotal + shippingCost + tax).toFixed(2));

  const addr = ord?.address || {};
  const pmRaw = String(ord?.paymentMethod || 'COD');
  const paymentDisplay =
    ord?.paymentMethodLabel ||
    (pmRaw === 'Card'
      ? 'Credit Card'
      : pmRaw === 'Online'
        ? 'Online Payment / PayPal'
        : 'Cash on Delivery');

  return {
    id: fullId,
    orderNumber: ord?.orderNumber || shortNumber,
    createdAt: ord?.createdAt || new Date().toISOString(),
    status: ord?.status || 'Processing',
    trackingCode:
      ord?.trackingCode ||
      `1Z${shortNumber.padEnd(14, '987654321').slice(0, 14)}`,
    address: {
      fullName: addr?.fullName || 'Customer',
      addressLine: addr?.addressLine || '',
      city: addr?.city || '',
      state: addr?.state || '',
      pincode: addr?.pincode || '',
      phone: addr?.phone || '',
    },
    paymentMethodLabel: paymentDisplay,
    billingAddressLabel: ord?.billingAddress || 'Same as Shipping',
    items,
    subtotal: computedSubtotal,
    shippingCost,
    tax,
    totalAmount,
  };
}

function OrderDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const trackingRef = useRef(null);

  const rawParamId = String(params?.orderId || '');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      if (typeof window !== 'undefined') {
        const cached = sessionStorage.getItem('lumiere_last_order');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (
            parsed &&
            (!rawParamId ||
              String(parsed.id) === rawParamId ||
              String(parsed.orderNumber) === rawParamId)
          ) {
            setOrder(normalizeOrder(parsed, rawParamId));
            setLoading(false);
            return;
          }
        }
      }

      if (rawParamId && /^[a-f\d]{24}$/i.test(rawParamId)) {
        const res = await api.get(`/order/${rawParamId}`, {
          withCredentials: true,
        });
        const norm = normalizeOrder(res?.data ?? res, rawParamId);
        if (norm) {
          setOrder(norm);
          setLoading(false);
          return;
        }
      }

      const meRes = await api.get('/auth/me', { withCredentials: true });
      const userId =
        meRes?.user?._id ||
        meRes?.user?.id ||
        meRes?.data?.user?._id ||
        meRes?.data?.user?.id ||
        '';

      if (userId) {
        const ordersRes = await api.get(`/order/${userId}`, {
          withCredentials: true,
        });
        const list = Array.isArray(ordersRes?.orders)
          ? ordersRes.orders
          : Array.isArray(ordersRes?.data?.orders)
            ? ordersRes.data.orders
            : [];
        const matched =
          list.find(
            (o) =>
              String(o?._id) === rawParamId ||
              String(o?._id || '').slice(-5).toUpperCase() ===
                rawParamId.toUpperCase()
          ) || list[0];

        if (matched) {
          setOrder(normalizeOrder(matched, rawParamId));
          setLoading(false);
          return;
        }
      }

      setErrorMsg('Order details nahi mil sake.');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Order details load karne mein masla aaya.'
      );
    } finally {
      setLoading(false);
    }
  }, [rawParamId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleTrackShipment = () => {
    trackingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDownloadInvoice = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#F7ECEC] text-[#1E1E24] py-8 px-4 sm:px-6 lg:px-10 font-sans">
      <div className="max-w-8xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push('/shop')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4A4442] hover:text-[#E84374] transition-colors cursor-pointer"
          >
            <FiArrowLeft size={16} />
            <span>Back to Shop</span>
          </button>

          <Link
            href="/shop"
            className="text-xs sm:text-sm font-medium text-[#3A3533] underline underline-offset-4 hover:text-[#1E1E24]"
          >
            Continue Shopping
          </Link>
        </div>

        {loading && (
          <div className="space-y-5 animate-pulse">
            <div className="h-24 bg-[#FAF4F4] rounded-2xl border border-[#EAE1E1]" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 h-64 bg-[#FAF4F4] rounded-2xl border border-[#EAE1E1]" />
              <div className="lg:col-span-4 h-64 bg-[#FAF4F4] rounded-2xl border border-[#EAE1E1]" />
            </div>
          </div>
        )}

        {!loading && errorMsg && !order && (
          <div className="bg-white rounded-2xl p-8 border border-[#F5C2D2] text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-semibold text-[#B4234E]">{errorMsg}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={loadOrder}
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 bg-[#FDF2F6] text-xs font-semibold text-[#B4234E] cursor-pointer"
              >
                <FiRefreshCw size={13} />
                <span>Retry</span>
              </button>
              <Link
                href="/shop"
                className="rounded-full px-5 py-2 bg-[#1E1E24] text-white text-xs font-semibold"
              >
                Go to Shop
              </Link>
            </div>
          </div>
        )}

        {!loading && order && (
          <div className="space-y-5">
            <OrderDetailsHeader
              order={order}
              onTrackShipment={handleTrackShipment}
              onDownloadInvoice={handleDownloadInvoice}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8 space-y-5">
                <OrderAddressPaymentGrid order={order} />
                <OrderItemsCard items={order.items} />
                <ShipmentTrackingCard order={order} trackingRef={trackingRef} />
              </div>

              <OrderTotalsCard order={order} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-screen w-full bg-[#F7ECEC] py-8 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto h-72 bg-[#FAF4F4] rounded-2xl border border-[#EAE1E1] animate-pulse" />
        </section>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}