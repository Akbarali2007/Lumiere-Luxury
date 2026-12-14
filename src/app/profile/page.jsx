'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FiUser,
  FiLogOut,
  FiArrowLeft,
  FiRefreshCw,
  FiCheck,
} from 'react-icons/fi';
import api from '@/services/api.js';
import ProfileSidebar from '@/components/profile/ProfileSidebar';
import ProfileOverviewTab from '@/components/profile/ProfileOverviewTab';
import ProfileEditTab from '@/components/profile/ProfileEditTab';
import ProfileOrdersTab from '@/components/profile/ProfileOrdersTab';
import ProfileAddressTab from '@/components/profile/ProfileAddressTab';
import ProfileSecurityTab from '@/components/profile/ProfileSecurityTab';

function extractUser(payload) {
  const body = payload?.data ?? payload ?? {};
  const userObj = body?.user ?? body?.data?.user ?? body;
  if (!userObj || typeof userObj !== 'object') return null;

  const id = userObj._id || userObj.id || userObj.userId || '';
  const name =
    userObj.name || userObj.fullName || userObj.username || 'Lumière Member';
  const email = userObj.email || '';
  const phone = userObj.phone || userObj.mobile || '';
  const role = userObj.role || 'user';

  const addrObj =
    typeof userObj.address === 'object' && userObj.address !== null
      ? userObj.address
      : {};

  const address = {
    street:
      addrObj.street ||
      addrObj.addressLine ||
      addrObj.line1 ||
      (typeof userObj.address === 'string' ? userObj.address : '') ||
      '',
    city: addrObj.city || userObj.city || '',
    state: addrObj.state || userObj.state || '',
    postalCode:
      addrObj.postalCode || addrObj.pincode || addrObj.zip || userObj.postalCode || '',
    country: addrObj.country || userObj.country || 'Pakistan',
  };

  if (!id && !email && !userObj.name && !userObj.fullName) return null;

  return {
    id: String(id),
    name: String(name),
    email: String(email),
    phone: String(phone),
    role: String(role),
    address,
  };
}

function extractAddressesList(payload) {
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
    addressLine: addr?.addressLine || addr?.street || '',
    city: addr?.city || '',
    state: addr?.state || '',
    pincode: addr?.pincode || addr?.postalCode || '',
    country: addr?.country || 'Pakistan',
    isDefault: Boolean(addr?.isDefault),
  }));
}

function extractOrdersList(payload) {
  const body = payload?.data ?? payload ?? {};
  const list = Array.isArray(body?.orders)
    ? body.orders
    : Array.isArray(body?.data?.orders)
      ? body.data.orders
      : Array.isArray(body)
        ? body
        : [];

  return list.map((ord, idx) => {
    const rawId = String(ord?._id || ord?.id || `ORD-${idx + 1001}`);
    const rawItems = Array.isArray(ord?.items) ? ord.items : [];

    const items = rawItems.map((it) => {
      const prod =
        typeof it?.productId === 'object' && it.productId !== null
          ? it.productId
          : typeof it?.product === 'object' && it.product !== null
            ? it.product
            : null;

      const image =
        it?.image ||
        prod?.image ||
        (Array.isArray(prod?.images) && prod.images.length > 0
          ? typeof prod.images[0] === 'string'
            ? prod.images[0]
            : prod.images[0]?.url || ''
          : '') ||
        '';

      return {
        title: it?.title || it?.name || prod?.title || prod?.name || 'Product',
        image,
        quantity: Math.max(1, Number(it?.quantity) || 1),
      };
    });

    return {
      id: rawId,
      shortCode: ord?.orderNumber || rawId.slice(-5).toUpperCase(),
      date: ord?.createdAt
        ? new Date(ord.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
        : ord?.date || 'Recent',
      status: String(ord?.status || ord?.orderStatus || 'Processing'),
      items,
      firstItemTitle: items[0]?.title || '',
      itemsCount: items.length > 0
        ? items.reduce((sum, it) => sum + it.quantity, 0)
        : Number(ord?.itemsCount || 1),
      total: Number(ord?.totalAmount ?? ord?.total ?? 0) || 0,
    };
  });
}

async function tryRequestWithFallback(requests) {
  let lastError = null;
  for (const fn of requests) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (status !== 404 && status !== 405) {
        throw err;
      }
    }
  }
  throw lastError;
}

function ProfileContent() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Profile Edit Form State
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Address Form State
  const [streetInput, setStreetInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [postalInput, setPostalInput] = useState('');
  const [countryInput, setCountryInput] = useState('Pakistan');
  const [savingAddress, setSavingAddress] = useState(false);

  // Password Change Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const syncFormsFromUser = useCallback((parsed) => {
    if (!parsed) return;
    setNameInput(parsed.name || '');
    setEmailInput(parsed.email || '');
    setPhoneInput(parsed.phone || '');
    setStreetInput(parsed.address?.street || '');
    setCityInput(parsed.address?.city || '');
    setStateInput(parsed.address?.state || '');
    setPostalInput(parsed.address?.postalCode || '');
    setCountryInput(parsed.address?.country || 'Pakistan');
  }, []);

  const applyDbAddressToForm = useCallback((addr) => {
    if (!addr) return;
    setStreetInput(addr.addressLine || addr.street || '');
    setCityInput(addr.city || '');
    setStateInput(addr.state || '');
    setPostalInput(addr.pincode || addr.postalCode || '');
    setCountryInput(addr.country || 'Pakistan');
  }, []);

  // Matches /api/order/:userId and /api/order/my-orders (fixes 404 on /orders/my-orders)
  const loadOrders = useCallback(async (uid = '') => {
    setLoadingOrders(true);
    try {
      const res = await tryRequestWithFallback([
        () =>
          uid
            ? api.get(`/order/${uid}`, { withCredentials: true })
            : Promise.reject(new Error('No uid')),
        () => api.get('/order/my-orders', { withCredentials: true }),
      ]);
      setOrders(extractOrdersList(res?.data ?? res));
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Loads saved addresses from /api/address/:userId
  const loadAddresses = useCallback(
    async (uid = '', fallbackUser = null) => {
      if (!uid) return;
      try {
        const res = await api.get(`/address/${uid}`, { withCredentials: true });
        const list = extractAddressesList(res?.data ?? res);
        setSavedAddresses(list);

        if (list.length > 0) {
          const primary = list.find((a) => a.isDefault) || list[0];
          applyDbAddressToForm(primary);
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  address: {
                    street: primary.addressLine || prev.address?.street || '',
                    city: primary.city || prev.address?.city || '',
                    state: primary.state || prev.address?.state || '',
                    postalCode:
                      primary.pincode || prev.address?.postalCode || '',
                    country: primary.country || prev.address?.country || 'Pakistan',
                  },
                }
              : fallbackUser
          );
        }
      } catch {
        setSavedAddresses([]);
      }
    },
    [applyDbAddressToForm]
  );

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await api.get('/auth/me', { withCredentials: true });
      const parsedUser = extractUser(res?.data ?? res);
      setUser(parsedUser);
      syncFormsFromUser(parsedUser);

      if (parsedUser) {
        await Promise.all([
          loadOrders(parsedUser.id),
          loadAddresses(parsedUser.id, parsedUser),
        ]);
      }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        setUser(null);
      } else {
        setErrorMsg(
          err?.response?.data?.message ||
            err?.message ||
            'Profile load karne mein masla aaya.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [loadOrders, loadAddresses, syncFormsFromUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/shop');
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setErrorMsg('');

    try {
      await api.post('/auth/logout', {}, { withCredentials: true });
    } catch {
      try {
        await api.get('/auth/logout', { withCredentials: true });
      } catch {
        // Proceed to clear client state and redirect
      }
    } finally {
      setUser(null);
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      setLoggingOut(false);
      router.push('/login');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;

    setSavingProfile(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        name: nameInput.trim(),
        email: emailInput.trim(),
        phone: phoneInput.trim(),
      };

      const res = await tryRequestWithFallback([
        () => api.put('/auth/profile', payload, { withCredentials: true }),
        () => api.patch('/auth/profile', payload, { withCredentials: true }),
        () => api.put('/users/profile', payload, { withCredentials: true }),
      ]);

      const updatedUser = extractUser(res?.data ?? res) || {
        ...user,
        ...payload,
      };
      setUser(updatedUser);
      syncFormsFromUser(updatedUser);
      setSuccessMsg('Profile details update ho gayi hain.');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Profile update nahi ho saki.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (savingAddress) return;

    setSavingAddress(true);
    setErrorMsg('');
    setSuccessMsg('');

    const normalizedAddr = {
      street: streetInput.trim(),
      city: cityInput.trim(),
      state: stateInput.trim(),
      postalCode: postalInput.trim(),
      country: countryInput.trim() || 'Pakistan',
    };

    try {
      if (user?.id) {
        try {
          await api.post(
            '/address/add',
            {
              userId: user.id,
              fullName: nameInput.trim() || user.name || 'Customer',
              phone: phoneInput.trim() || user.phone || '0000000000',
              addressLine: normalizedAddr.street,
              city: normalizedAddr.city,
              state: normalizedAddr.state,
              pincode: normalizedAddr.postalCode || '00000',
              isDefault: savedAddresses.length === 0,
            },
            { withCredentials: true }
          );
          await loadAddresses(user.id);
        } catch {
          // Fallback to user profile address endpoint
          await tryRequestWithFallback([
            () =>
              api.put(
                '/auth/address',
                { address: normalizedAddr },
                { withCredentials: true }
              ),
            () =>
              api.put(
                '/auth/profile',
                { address: normalizedAddr },
                { withCredentials: true }
              ),
          ]);
        }
      }

      setUser((prev) =>
        prev ? { ...prev, address: normalizedAddr } : prev
      );
      setSuccessMsg('Shipping address save ho gaya hai.');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Address save nahi ho saka.'
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (savingPassword) return;

    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword || !newPassword) {
      setErrorMsg('Current aur new password dono darj karein.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password kam se kam 6 characters ka hona chahiye.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password aur confirm password match nahi kar rahe.');
      return;
    }

    setSavingPassword(true);
    try {
      const pwdPayload = { currentPassword, newPassword };
      await tryRequestWithFallback([
        () =>
          api.put('/auth/update-password', pwdPayload, {
            withCredentials: true,
          }),
        () =>
          api.put('/auth/change-password', pwdPayload, {
            withCredentials: true,
          }),
        () =>
          api.post('/auth/change-password', pwdPayload, {
            withCredentials: true,
          }),
      ]);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMsg('Password kamyabi se update ho gaya hai.');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Password update nahi ho saka.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-10 px-4 sm:px-6 lg:px-15 font-sans">
      <div className="max-w-8xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5E5552] hover:text-[#9E2A52] transition-colors cursor-pointer"
          >
            <FiArrowLeft size={16} />
            <span>Back</span>
          </button>

          {user && (
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white border border-[#E5DBD7] hover:border-[#D82B6A] text-xs sm:text-sm font-medium text-[#9E2A52] transition-colors cursor-pointer disabled:opacity-50"
            >
              <FiLogOut size={15} />
              <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          )}
        </div>

        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1E1E24] font-normal">
            My Account
          </h1>
          <p className="text-xs sm:text-sm text-[#5E5552] mt-1">
            Manage your profile, orders, shipping address, bag, and security settings.
          </p>
        </div>

        {successMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#EEF8F2] border border-[#CBEAD7] text-xs sm:text-sm text-[#1F6B43] flex items-center gap-2">
            <FiCheck size={15} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={loadProfile}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#F5C6D6] text-xs font-semibold text-[#9E3456] shrink-0 cursor-pointer"
            >
              <FiRefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFE6E2] space-y-4 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#F3EAE7]" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-48 bg-[#F3EAE7] rounded" />
                <div className="h-4 w-64 bg-[#F3EAE7] rounded" />
              </div>
            </div>
          </div>
        )}

        {!loading && user && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <ProfileSidebar
              user={user}
              activeTab={activeTab}
              onSelectTab={(tabId) => {
                setActiveTab(tabId);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              loggingOut={loggingOut}
              onLogout={handleLogout}
            />

            <div className="lg:col-span-8 space-y-5">
              {activeTab === 'overview' && (
                <ProfileOverviewTab
                  user={user}
                  onEditClick={() => setActiveTab('profile')}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileEditTab
                  nameInput={nameInput}
                  setNameInput={setNameInput}
                  emailInput={emailInput}
                  setEmailInput={setEmailInput}
                  phoneInput={phoneInput}
                  setPhoneInput={setPhoneInput}
                  savingProfile={savingProfile}
                  onSubmit={handleSaveProfile}
                />
              )}

              {activeTab === 'orders' && (
                <ProfileOrdersTab orders={orders} loadingOrders={loadingOrders} />
              )}

              {activeTab === 'address' && (
                <ProfileAddressTab
                  savedAddresses={savedAddresses}
                  onSelectSavedAddress={applyDbAddressToForm}
                  streetInput={streetInput}
                  setStreetInput={setStreetInput}
                  cityInput={cityInput}
                  setCityInput={setCityInput}
                  stateInput={stateInput}
                  setStateInput={setStateInput}
                  postalInput={postalInput}
                  setPostalInput={setPostalInput}
                  countryInput={countryInput}
                  setCountryInput={setCountryInput}
                  savingAddress={savingAddress}
                  onSubmit={handleSaveAddress}
                />
              )}

              {activeTab === 'security' && (
                <ProfileSecurityTab
                  currentPassword={currentPassword}
                  setCurrentPassword={setCurrentPassword}
                  newPassword={newPassword}
                  setNewPassword={setNewPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  savingPassword={savingPassword}
                  onSubmit={handleChangePassword}
                />
              )}
            </div>
          </div>
        )}

        {!loading && !user && !errorMsg && (
          <div className="bg-white rounded-2xl p-8 border border-[#EFE6E2] text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FBF6F4] text-[#D82B6A] mx-auto flex items-center justify-center">
              <FiUser size={22} />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#1E1E24]">
                You are not logged in
              </h2>
              <p className="text-xs sm:text-sm text-[#5E5552]">
                Sign in to view your profile details, orders, bag, and wishlist.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <Link
                href="/login"
                style={{
                  background:
                    'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
                }}
                className="rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium hover:opacity-95"
              >
                Go to Login
              </Link>
              <Link
                href="/shop"
                className="rounded-full px-6 py-2.5 bg-white border border-[#E5DBD7] text-xs sm:text-sm font-medium text-[#1E1E24] hover:bg-[#FBF6F4]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function UserProfilePage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-screen w-full bg-[#FBF6F4] py-10 px-4 sm:px-6 lg:px-10">
          <div className="max-w-5xl mx-auto h-64 bg-white rounded-2xl border border-[#EFE6E2] animate-pulse" />
        </section>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}