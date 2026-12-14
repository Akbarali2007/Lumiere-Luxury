'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import api from '@/services/api.js';
import CheckoutFormSection from '@/components/checkout/CheckoutFormSection';
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary';
import OrderConfirmationView from '@/components/checkout/OrderConfirmationView';

function extractUser(payload) {
  const body = payload?.data ?? payload ?? {};
  const userObj = body?.user ?? body?.data?.user ?? body;
  if (!userObj || typeof userObj !== 'object') return null;

  const id = userObj._id || userObj.id || userObj.userId || '';
  const name =
    userObj.name || userObj.fullName || userObj.username || 'Lumière Member';
  const email = userObj.email || '';
  const phone = userObj.phone || userObj.mobile || '';

  if (!id && !email && !userObj.name && !userObj.fullName) return null;

  return {
    id: String(id),
    name: String(name),
    email: String(email),
    phone: String(phone),
  };
}

function extractCartItems(payload) {
  const body = payload?.data ?? payload ?? {};
  const cartObj = body?.cart ?? body?.data?.cart ?? body;
  const rawItems = Array.isArray(cartObj?.items)
    ? cartObj.items
    : Array.isArray(body?.items)
      ? body.items
      : Array.isArray(body)
        ? body
        : [];

  return rawItems
    .map((item, idx) => {
      const prod =
        typeof item?.productId === 'object' && item.productId !== null
          ? item.productId
          : typeof item?.product === 'object' && item.product !== null
            ? item.product
            : null;

      const productId = String(
        prod?._id || prod?.id || item?.productId || item?.product || idx
      );
      const title =
        prod?.title || prod?.name || item?.title || item?.name || 'Product';
      const price = Number(prod?.price ?? item?.price ?? 0) || 0;
      const quantity = Math.max(1, Number(item?.quantity) || 1);
      const image =
        prod?.image ||
        (Array.isArray(prod?.images) && prod.images.length > 0
          ? typeof prod.images[0] === 'string'
            ? prod.images[0]
            : prod.images[0]?.url || ''
          : '') ||
        item?.image ||
        '';

      return {
        id: String(item?._id || `${productId}-${idx}`),
        productId,
        title,
        price,
        quantity,
        image,
      };
    })
    .filter((it) => it.quantity > 0);
}

function extractAddresses(payload) {
  const body = payload?.data ?? payload ?? {};
  const list = Array.isArray(body?.addresses)
    ? body.addresses
    : Array.isArray(body?.data?.addresses)
      ? body.data.addresses
      : Array.isArray(body)
        ? body
        : [];

  return list.map((addr, idx) => ({
    id: String(addr?._id || addr?.id || idx),
    fullName: addr?.fullName || '',
    phone: addr?.phone || '',
    addressLine: addr?.addressLine || '',
    city: addr?.city || '',
    state: addr?.state || '',
    pincode: addr?.pincode || '',
    isDefault: Boolean(addr?.isDefault),
  }));
}

function CheckoutContent() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const [shippingForm, setShippingForm] = useState({
    email: '',
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const applySavedAddressToForm = useCallback(
    (addr, fallbackEmail = '', fallbackName = '') => {
      setShippingForm((prev) => ({
        email: addr?.email || prev.email || fallbackEmail || '',
        fullName: addr?.fullName || prev.fullName || fallbackName || '',
        addressLine1: addr?.addressLine || '',
        addressLine2: prev.addressLine2 || '',
        city: addr?.city || '',
        state: addr?.state || '',
        postalCode: addr?.pincode || '',
        phone: addr?.phone || prev.phone || '',
      }));
    },
    []
  );

  const loadCheckoutData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const meRes = await api.get('/auth/me', { withCredentials: true });
      const parsedUser = extractUser(meRes?.data ?? meRes);
      setUser(parsedUser);

      if (!parsedUser) {
        setLoading(false);
        return;
      }

      setShippingForm((prev) => ({
        ...prev,
        email: prev.email || parsedUser.email || '',
        fullName: prev.fullName || parsedUser.name || '',
        phone: prev.phone || parsedUser.phone || '',
      }));

      if (parsedUser.id) {
        try {
          const cartRes = await api.get(`/cart/${parsedUser.id}`, {
            withCredentials: true,
          });
          setItems(extractCartItems(cartRes?.data ?? cartRes));
        } catch {
          setItems([]);
        }

        try {
          const addrRes = await api.get(`/address/${parsedUser.id}`, {
            withCredentials: true,
          });
          const list = extractAddresses(addrRes?.data ?? addrRes);
          setAddresses(list);

          if (list.length > 0) {
            const defaultAddr = list.find((a) => a.isDefault) || list[0];
            setSelectedAddressId(defaultAddr.id);
            applySavedAddressToForm(
              defaultAddr,
              parsedUser.email,
              parsedUser.name
            );
          }
        } catch {
          setAddresses([]);
        }
      }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        setUser(null);
      } else {
        setErrorMsg(
          err?.response?.data?.message ||
            err?.message ||
            'Checkout data load karne mein masla aaya.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [applySavedAddressToForm]);

  useEffect(() => {
    loadCheckoutData();
  }, [loadCheckoutData]);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/cart');
    }
  };

  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddressId(addrId);
    if (!addrId) return;
    const chosen = addresses.find((a) => a.id === addrId);
    if (chosen) {
      applySavedAddressToForm(chosen, user?.email, user?.name);
    }
  };

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const shippingCost = shippingMethod === 'express' ? 15 : 0;
  const estimatedTax =
    items.length > 0 ? Number((subtotal * 0.08).toFixed(2)) : 0;
  const grandTotal = Number((subtotal + shippingCost + estimatedTax).toFixed(2));

  const handleCompleteOrder = async (e) => {
    if (e) e.preventDefault();
    if (placingOrder || !user?.id) return;

    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Aapka cart khali hai.');
      return;
    }

    const combinedAddressLine = [
      shippingForm.addressLine1.trim(),
      shippingForm.addressLine2.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    if (!combinedAddressLine || !shippingForm.city.trim()) {
      setErrorMsg('Please Address Line 1 aur City darj karein.');
      return;
    }

    if (paymentMethod === 'card') {
      const cleanCard = cardDetails.cardNumber.replace(/\s+/g, '');
      if (
        cleanCard.length < 12 ||
        !cardDetails.expiry.trim() ||
        !cardDetails.cvv.trim()
      ) {
        setErrorMsg('Please card number, expiry, aur CVV darj karein.');
        return;
      }
    }

    const addressPayload = {
      fullName: (shippingForm.fullName || user.name || 'Customer').trim(),
      phone: (shippingForm.phone || user.phone || '0000000000').trim(),
      addressLine: combinedAddressLine,
      city: shippingForm.city.trim(),
      state: shippingForm.state.trim(),
      pincode: (shippingForm.postalCode || '00000').trim(),
    };

    try {
      setPlacingOrder(true);

      if (!selectedAddressId) {
        try {
          await api.post(
            '/address/add',
            {
              userId: user.id,
              ...addressPayload,
              isDefault: addresses.length === 0,
            },
            { withCredentials: true }
          );
        } catch {
          // Proceed with order placement even if address save fails
        }
      }

      const backendPayment =
        paymentMethod === 'card'
          ? 'Card'
          : paymentMethod === 'paypal'
            ? 'Online'
            : 'COD';

      const res = await api.post(
        '/order/place',
        {
          userId: user.id,
          ...(selectedAddressId ? { addressId: selectedAddressId } : {}),
          address: addressPayload,
          paymentMethod: backendPayment,
        },
        { withCredentials: true }
      );

      const data = res?.data ?? res;
      const rawId = String(
        data?.orderId || data?.order?._id || data?.data?.order?._id || ''
      );
      const displayOrderNumber = rawId ? rawId.slice(-5).toUpperCase() : '10384';

      const confirmedItems =
        Array.isArray(data?.order?.items) && data.order.items.length > 0
          ? data.order.items.map((it, idx) => ({
              id: String(it?._id || it?.productId || idx),
              title: it?.title || 'Product',
              quantity: Math.max(1, Number(it?.quantity) || 1),
              price: Number(it?.price) || 0,
              image: it?.image || '',
              size: it?.size || '',
              color: it?.color || '',
            }))
          : items;

      const confirmedSubtotal = confirmedItems.reduce(
        (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1),
        0
      );
      const confirmedTax =
        confirmedSubtotal > 0
          ? Number((confirmedSubtotal * 0.08).toFixed(2))
          : 0;
      const confirmedTotal =
        Number(data?.order?.totalAmount) ||
        Number((confirmedSubtotal + shippingCost + confirmedTax).toFixed(2));

      const paymentMethodLabel =
        paymentMethod === 'card'
          ? 'Credit Card'
          : paymentMethod === 'paypal'
            ? 'PayPal'
            : 'Cash on Delivery';

      const orderRecord = {
        id: rawId,
        orderNumber: displayOrderNumber,
        createdAt: data?.order?.createdAt || new Date().toISOString(),
        status: data?.order?.status || 'Processing',
        address: addressPayload,
        email: (shippingForm.email || user.email || 'customer@example.com').trim(),
        items: confirmedItems,
        subtotal: confirmedSubtotal,
        shippingCost,
        tax: confirmedTax,
        totalAmount: confirmedTotal,
        paymentMethod: backendPayment,
        paymentMethodLabel,
      };

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('lumiere_last_order', JSON.stringify(orderRecord));
      }

      setPlacedOrder(orderRecord);
      setItems([]);
      window.dispatchEvent(new Event('lumiere:bag-updated'));
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Order complete karne mein masla aaya.'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#F7ECEC] text-[#1E1E24] py-8 px-4 sm:px-6 lg:px-10 font-sans">
      <div className="max-w-8xl mx-auto space-y-5">
        {!placedOrder && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4A4442] hover:text-[#E84374] transition-colors cursor-pointer"
            >
              <FiArrowLeft size={16} />
              <span>Back</span>
            </button>

            {user && (
              <span className="text-xs text-[#6B625F]">
                Signed in as{' '}
                <strong className="text-[#1E1E24]">
                  {user.email || user.name}
                </strong>
              </span>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-white border border-[#F5C2D2] text-xs sm:text-sm text-[#B4234E] flex items-center justify-between gap-4 shadow-xs">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={loadCheckoutData}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FDF2F6] text-xs font-semibold text-[#B4234E] shrink-0 cursor-pointer"
            >
              <FiRefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-8 h-[460px] bg-white rounded-2xl border border-[#ECE4E4]" />
            <div className="lg:col-span-4 h-[380px] bg-[#FBF6F6] rounded-2xl border border-[#ECE4E4]" />
          </div>
        )}

        {!loading && !user && !errorMsg && (
          <div className="bg-white rounded-2xl p-8 border border-[#ECE4E4] text-center space-y-4 max-w-lg mx-auto shadow-xs">
            <h2 className="text-lg font-bold text-[#1E1E24]">
              Please sign in to complete your order
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5552]">
              Shipping address aur order place karne ke liye apne account mein login karein.
            </p>
            <Link
              href="/login"
              style={{
                background: 'linear-gradient(90deg, #F04B7A 0%, #DF3364 100%)',
              }}
              className="inline-block rounded-full px-7 py-2.5 text-white text-xs sm:text-sm font-semibold shadow-sm"
            >
              Go to Login
            </Link>
          </div>
        )}

        {!loading && user && placedOrder && (
          <OrderConfirmationView placedOrder={placedOrder} />
        )}

        {!loading && user && !placedOrder && (
          <form
            onSubmit={handleCompleteOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <CheckoutFormSection
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSelectSavedAddress={handleSelectSavedAddress}
              shippingForm={shippingForm}
              onChangeShippingForm={setShippingForm}
              shippingMethod={shippingMethod}
              onChangeShippingMethod={setShippingMethod}
              paymentMethod={paymentMethod}
              onChangePaymentMethod={setPaymentMethod}
              cardDetails={cardDetails}
              onChangeCardDetails={setCardDetails}
            />

            <CheckoutOrderSummary
              items={items}
              subtotal={subtotal}
              shippingCost={shippingCost}
              estimatedTax={estimatedTax}
              grandTotal={grandTotal}
              placingOrder={placingOrder}
            />
          </form>
        )}
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-screen w-full bg-[#F7ECEC] py-8 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto h-80 bg-white rounded-2xl border border-[#EAE1E1] animate-pulse" />
        </section>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}