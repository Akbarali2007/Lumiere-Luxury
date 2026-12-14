'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FiRefreshCw } from 'react-icons/fi';
import api from '@/services/api.js';
import ProductGallery from '@/components/products/ProductGallery.jsx';
import ProductInfoPanel from '@/components/products/ProductInfoPanel.jsx';
import RelatedProductsSection from '@/components/products/RelatedProductsSection.jsx';

const FALLBACK_IMAGE = '/products/bag-cream.jpg';

function normalizeSingleProduct(raw, fallbackId = '') {
  if (!raw || typeof raw !== 'object') return null;

  const imagesList = Array.isArray(raw.images)
    ? raw.images
        .map((img) => (typeof img === 'string' ? img : img?.url || ''))
        .filter(Boolean)
    : [];

  const primaryImage =
    raw.image || raw.thumbnail || imagesList[0] || FALLBACK_IMAGE;

  const gallery = imagesList.length > 0 ? imagesList : [primaryImage];

  const categoryName =
    typeof raw.category === 'string'
      ? raw.category
      : raw.category?.name || 'Bags';

  return {
    id: String(raw._id || raw.id || fallbackId),
    title: raw.title || raw.name || 'Untitled Product',
    description: raw.description || '',
    materials: raw.materials || '',
    category: categoryName,
    price: Number(raw.price ?? 0) || 0,
    oldPrice: Number(raw.oldPrice ?? raw.compareAtPrice ?? 0) || 0,
    stock: raw.stock ?? raw.quantity ?? null,
    rating: Number(raw.rating ?? 5) || 5,
    reviews: Number(raw.reviews ?? raw.numReviews ?? 124) || 0,
    image: primaryImage,
    images: gallery,
  };
}

function extractProductsList(payload) {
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

function SingleProductContent() {
  const params = useParams();
  const router = useRouter();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id || '';

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [userId, setUserId] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Blush Pink');

  const [busyWishlistId, setBusyWishlistId] = useState('');
  const [addingCartId, setAddingCartId] = useState('');
  const [justAddedCartId, setJustAddedCartId] = useState('');
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [authPrompt, setAuthPrompt] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const loadSessionAndWishlist = useCallback(async () => {
    try {
      const authRes = await api.get('/auth/me', { withCredentials: true });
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

      try {
        const wishRes = await api.get(`/wishlist/${idStr}`, {
          withCredentials: true,
        });
        setWishlist(extractWishlistIds(wishRes?.data ?? wishRes));
      } catch {
        setWishlist([]);
      }
    } catch {
      setUserId('');
      setWishlist([]);
    }
  }, []);

  const loadProductDetails = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setErrorMsg('');

    try {
      let rawProduct = null;
      let allRawList = [];

      try {
        const res = await api.get(`/products/${productId}`, {
          withCredentials: true,
        });
        const body = res?.data ?? res;
        rawProduct = body?.product ?? body?.data ?? body;
      } catch (singleErr) {
        if (singleErr?.response?.status === 404) {
          const listRes = await api.get('/products', { withCredentials: true });
          allRawList = extractProductsList(listRes?.data ?? listRes);
          rawProduct =
            allRawList.find(
              (item) => String(item?._id || item?.id || '') === String(productId)
            ) || null;
        } else {
          throw singleErr;
        }
      }

      const normalized = normalizeSingleProduct(rawProduct, productId);

      if (!normalized || !normalized.id || !rawProduct) {
        setErrorMsg('Product details could not be found.');
        setProduct(null);
        setLoading(false);
        return;
      }

      setProduct(normalized);
      setQuantity(1);

      try {
        if (allRawList.length === 0) {
          const allRes = await api.get('/products', { withCredentials: true });
          allRawList = extractProductsList(allRes?.data ?? allRes);
        }

        const related = allRawList
          .map((item, idx) => normalizeSingleProduct(item, `rel-${idx}`))
          .filter((item) => item && item.id !== normalized.id)
          .slice(0, 4);

        setRelatedProducts(related);
      } catch {
        setRelatedProducts([]);
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to load product details.'
      );
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadSessionAndWishlist();
    loadProductDetails();
  }, [loadSessionAndWishlist, loadProductDetails]);

  const ensureLoggedIn = async () => {
    if (userId) return userId;

    try {
      const authRes = await api.get('/auth/me', { withCredentials: true });
      const body = authRes?.data ?? authRes;
      const userObj = body?.user ?? body?.data?.user ?? body?.data ?? body;
      const resolvedId = userObj?._id || userObj?.id || userObj?.userId || '';
      if (resolvedId) {
        const idStr = String(resolvedId);
        setUserId(idStr);
        setAuthPrompt('');
        return idStr;
      }
    } catch {
      // Prompt shown below
    }

    setAuthPrompt('Please log in first to add items to your bag or wishlist.');
    return '';
  };

  const handleToggleWishlist = async (targetProductId) => {
    const pid = String(targetProductId || product?.id || '');
    if (!pid || busyWishlistId) return;

    const activeUserId = await ensureLoggedIn();
    if (!activeUserId) return;

    setBusyWishlistId(pid);
    setToastMsg('');

    try {
      const res = await api.post(
        '/wishlist/toggle',
        { userId: activeUserId, productId: pid },
        { withCredentials: true }
      );
      const data = res?.data ?? res;

      setWishlist((prev) =>
        typeof data?.wishlisted === 'boolean'
          ? data.wishlisted
            ? prev.includes(pid)
              ? prev
              : [...prev, pid]
            : prev.filter((item) => item !== pid)
          : prev.includes(pid)
            ? prev.filter((item) => item !== pid)
            : [...prev, pid]
      );

      window.dispatchEvent(new Event('lumiere:bag-updated'));
      if (data?.message) setToastMsg(data.message);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Could not update wishlist.'
      );
    } finally {
      setBusyWishlistId('');
    }
  };

  const handleAddToCart = async (targetProduct = product, qty = quantity) => {
    const pid = String(targetProduct?.id || '');
    if (!pid || addingCartId) return;

    const activeUserId = await ensureLoggedIn();
    if (!activeUserId) return;

    setAddingCartId(pid);
    setToastMsg('');

    try {
      const res = await api.post(
        '/cart/add',
        { userId: activeUserId, productId: pid, quantity: qty },
        { withCredentials: true }
      );
      const data = res?.data ?? res;

      setJustAddedCartId(pid);
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      setToastMsg(
        data?.message || `${targetProduct?.title || 'Item'} added to your bag.`
      );

      setTimeout(() => {
        setJustAddedCartId((curr) => (curr === pid ? '' : curr));
      }, 1600);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Failed to add item to bag.'
      );
    } finally {
      setAddingCartId('');
    }
  };

  const handleBuyNow = async () => {
    if (!product?.id || isBuyingNow) return;

    const activeUserId = await ensureLoggedIn();
    if (!activeUserId) return;

    setIsBuyingNow(true);
    try {
      await api.post(
        '/cart/add',
        { userId: activeUserId, productId: product.id, quantity },
        { withCredentials: true }
      );
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      router.push('/checkout');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Unable to proceed to checkout.'
      );
      setIsBuyingNow(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-8 px-4 sm:px-6 lg:px-18 font-sans">
      <div className="max-w-8xl mx-auto space-y-6">
        {authPrompt && (
          <div className="px-4 py-3 rounded-xl bg-white border border-[#F3D0DC] text-xs sm:text-sm text-[#1E1E24] flex items-center justify-between gap-4">
            <span>{authPrompt}</span>
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full bg-[#E15B88] text-white text-xs font-medium shrink-0 hover:opacity-95"
            >
              Login
            </Link>
          </div>
        )}

        {toastMsg && !errorMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-white border border-[#EAE0DC] text-xs text-[#4E4644]">
            {toastMsg}
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={loadProductDetails}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#F5C6D6] text-xs font-semibold text-[#9E3456] shrink-0 cursor-pointer"
            >
              <FiRefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 animate-pulse">
            <div className="lg:col-span-5 aspect-[4/4.2] rounded-[20px] bg-white border border-[#EFE6E2]" />
            <div className="lg:col-span-7 space-y-4">
              <div className="h-9 w-3/4 bg-white rounded" />
              <div className="h-5 w-32 bg-white rounded" />
              <div className="h-7 w-40 bg-white rounded" />
              <div className="h-16 w-full bg-white rounded" />
              <div className="h-10 w-full bg-white rounded-full" />
            </div>
          </div>
        )}

        {!loading && product && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Hero Image + 4 Thumbnails + Trust Strip */}
            <div className="lg:col-span-5">
              <ProductGallery
                images={product.images}
                title={product.title}
                activeColorName={selectedColor}
              />
            </div>

            {/* Right Column: Title, Rating, Price, Color Selector, Actions, Accordions + You May Also Like */}
            <div className="lg:col-span-7 space-y-6">
              <ProductInfoPanel
                product={product}
                quantity={quantity}
                onChangeQuantity={setQuantity}
                isWished={wishlist.includes(product.id)}
                isBusyWishlist={busyWishlistId === product.id}
                isAddingCart={addingCartId === product.id}
                justAddedCart={justAddedCartId === product.id}
                isBuyingNow={isBuyingNow}
                onToggleWishlist={() => handleToggleWishlist(product.id)}
                onAddToCart={() => handleAddToCart(product, quantity)}
                onBuyNow={handleBuyNow}
                selectedColor={selectedColor}
                onSelectColor={setSelectedColor}
              />

              <RelatedProductsSection
                products={relatedProducts}
                wishlist={wishlist}
                busyWishlistId={busyWishlistId}
                onToggleWishlist={handleToggleWishlist}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function SingleProductPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-screen w-full bg-[#FBF6F4] py-8 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto h-96 bg-white rounded-2xl border border-[#EFE6E2] animate-pulse" />
        </section>
      }
    >
      <SingleProductContent />
    </Suspense>
  );
}