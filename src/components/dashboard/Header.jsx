'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Bell, Calendar, ChevronDown, X, Menu } from 'lucide-react';
import API from '@/services/api';

const decodeJwtUserFromCookies = () => {
  if (typeof document === 'undefined' || !document.cookie) return null;

  const cookies = document.cookie.split(';').map((item) => item.trim());
  const tokenKeys = ['token', 'jwt', 'accessToken', 'adminToken', 'authToken'];

  for (const cookieStr of cookies) {
    const eqIndex = cookieStr.indexOf('=');
    if (eqIndex === -1) continue;

    const key = cookieStr.slice(0, eqIndex).trim();
    const value = cookieStr.slice(eqIndex + 1).trim();

    if (tokenKeys.includes(key) || key.toLowerCase().includes('token')) {
      const parts = value.split('.');
      if (parts.length !== 3) continue;

      try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(
          base64.length + ((4 - (base64.length % 4)) % 4),
          '='
        );
        const jsonPayload = decodeURIComponent(
          atob(padded)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const payload = JSON.parse(jsonPayload);
        const userObj = payload?.user || payload?.admin || payload;

        if (userObj && (userObj.name || userObj.email || userObj.fullName)) {
          return {
            name: userObj.name || userObj.fullName || userObj.adminName || '',
            role: userObj.role || '',
            avatar: userObj.avatar || userObj.image || '',
          };
        }
      } catch {
        // Ignore invalid JWT payloads
      }
    }
  }

  return null;
};

const formatShortDate = (date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

const getDateRangeLabel = (days) => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (days - 1));
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
};

const extractArray = (res, keys = []) => {
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
};

export default function Header({
  searchKeyword = '',
  setSearchKeyword = () => {},
  rangeDays = 30,
  setRangeDays,
  onOpenMenu = () => {},
}) {
  const [internalRangeDays, setInternalRangeDays] = useState(rangeDays);
  const activeRangeDays =
    typeof setRangeDays === 'function' ? rangeDays : internalRangeDays;
  const updateRangeDays =
    typeof setRangeDays === 'function' ? setRangeDays : setInternalRangeDays;

  const [adminProfile, setAdminProfile] = useState({
    name: '',
    role: '',
    avatar: '',
  });
  const [alerts, setAlerts] = useState([]);
  const [showRangeMenu, setShowRangeMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);

  const rangeRef = useRef(null);
  const alertsRef = useRef(null);

  const loadHeaderData = useCallback(async () => {
    const cookieUser = decodeJwtUserFromCookies();
    if (cookieUser) {
      setAdminProfile((prev) => ({
        name: cookieUser.name || prev.name,
        role: cookieUser.role || prev.role,
        avatar: cookieUser.avatar || prev.avatar,
      }));
    }

    try {
      const profileRes = await API.get('/admin/profile', {
        withCredentials: true,
        skipErrorLog: true,
      });
      const admin =
        profileRes?.admin ||
        profileRes?.user ||
        profileRes?.data?.admin ||
        profileRes?.data?.user ||
        profileRes?.data ||
        null;

      if (admin && typeof admin === 'object') {
        setAdminProfile({
          name: String(
            admin.name || admin.fullName || admin.adminName || cookieUser?.name || ''
          ).trim(),
          role: String(admin.role || cookieUser?.role || '').trim(),
          avatar: String(
            admin.avatar || admin.image || cookieUser?.avatar || ''
          ).trim(),
        });
      }
    } catch {
      // Keep cookie fallback if profile endpoint is unreachable
    }

    try {
      const [ordersRes, productsRes] = await Promise.all([
        API.get('/orders', { withCredentials: true, skipErrorLog: true }).catch(
          () => null
        ),
        API.get('/products', {
          withCredentials: true,
          skipErrorLog: true,
        }).catch(() => null),
      ]);

      const orders = extractArray(ordersRes, ['orders', 'items']);
      const products = extractArray(productsRes, ['products', 'items']);

      const nextAlerts = [];
      const placedOrdersCount = orders.filter(
        (o) => String(o?.status || 'Placed').toLowerCase() === 'placed'
      ).length;
      if (placedOrdersCount > 0) {
        nextAlerts.push({
          id: 'placed-orders',
          text: `${placedOrdersCount} new order(s) awaiting processing`,
        });
      }

      const lowStockCount = products.filter(
        (p) => Number(p?.stock ?? 0) > 0 && Number(p?.stock ?? 0) <= 10
      ).length;
      if (lowStockCount > 0) {
        nextAlerts.push({
          id: 'low-stock',
          text: `${lowStockCount} product(s) running low on stock`,
        });
      }

      const outOfStockCount = products.filter(
        (p) => Number(p?.stock ?? 0) <= 0
      ).length;
      if (outOfStockCount > 0) {
        nextAlerts.push({
          id: 'out-of-stock',
          text: `${outOfStockCount} product(s) out of stock`,
        });
      }

      setAlerts(nextAlerts);
    } catch {
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    loadHeaderData();
  }, [loadHeaderData]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (rangeRef.current && !rangeRef.current.contains(e.target)) {
        setShowRangeMenu(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target)) {
        setShowAlertsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const displayName = adminProfile.name || 'Account';
  const displayRole = adminProfile.role
    ? adminProfile.role.charAt(0).toUpperCase() + adminProfile.role.slice(1)
    : '';
  const initialLetter = displayName.charAt(0).toUpperCase() || 'A';

  return (
    <header className="w-full bg-white border-b border-[#F3E5E9] px-3.5 py-3 sm:px-6 sm:py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4 sticky top-0 z-30 font-sans shadow-xs">
      {/* Top Row on Mobile: Menu Button + Search + Actions */}
      <div className="flex items-center justify-between gap-2.5 w-full md:w-auto md:flex-1">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2.5 rounded-xl border border-[#EBE1E5] text-[#444] hover:bg-[#FAF8F9] transition-colors shrink-0 cursor-pointer"
          >
            <Menu size={18} />
          </button>

          {/* Search Bar */}
          <div className="w-full md:max-w-sm relative min-w-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#A0A0A0]">
              <Search size={17} />
            </div>
            <input
              type="text"
              placeholder="Search products, orders..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-3 py-2 sm:py-2.5 bg-[#FAF8F9] border border-[#EBE1E5] rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#E15B88] focus:bg-white transition-all text-[#1A1A1A] placeholder-[#B0B0B0]"
            />
          </div>
        </div>

        {/* Right: Actions, Date Picker & Profile */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          {/* Notifications */}
          <div className="relative" ref={alertsRef}>
            <button
              type="button"
              onClick={() => setShowAlertsMenu((prev) => !prev)}
              aria-label="Notifications"
              className="p-2 sm:p-2.5 rounded-xl border border-[#EBE1E5] text-[#555] hover:bg-[#FAF8F9] relative transition-colors cursor-pointer"
            >
              <Bell size={17} />
              {alerts.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#E15B88] rounded-full" />
              )}
            </button>

            {showAlertsMenu && (
              <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white border border-[#EBE1E5] rounded-2xl shadow-xl p-3 z-40">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F3E5E9]">
                  <span className="text-xs font-bold text-[#1A1A1A]">
                    Store Alerts ({alerts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAlertsMenu(false)}
                    className="text-[#8E8E93] hover:text-[#1A1A1A] cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
                {alerts.length === 0 ? (
                  <p className="text-xs text-[#8E8E93] py-3 text-center">
                    No active alerts right now.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs text-[#3A3537]">
                    {alerts.map((item) => (
                      <li
                        key={item.id}
                        className="p-2 rounded-xl bg-[#FAF8F9] border border-[#F3E5E9]"
                      >
                        {item.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Date Range Selector */}
          <div className="relative hidden sm:block" ref={rangeRef}>
            <button
              type="button"
              onClick={() => setShowRangeMenu((prev) => !prev)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EBE1E5] text-xs font-medium text-[#444] bg-white hover:bg-[#FAF8F9] transition-colors cursor-pointer"
            >
              <Calendar size={15} className="text-[#E15B88]" />
              <span>{getDateRangeLabel(activeRangeDays)}</span>
              <ChevronDown size={14} className="text-[#888]" />
            </button>

            {showRangeMenu && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#EBE1E5] rounded-xl shadow-lg py-1 z-40">
                {[
                  { label: 'Last 7 Days', days: 7 },
                  { label: 'Last 30 Days', days: 30 },
                  { label: 'Last 90 Days', days: 90 },
                ].map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => {
                      updateRangeDays(opt.days);
                      setShowRangeMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                      activeRangeDays === opt.days
                        ? 'bg-[#FCEEF3] text-[#B73262] font-semibold'
                        : 'text-[#444] hover:bg-[#FAF8F9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-2 pl-1.5 sm:pl-2 border-l border-[#EBE1E5]">
            {adminProfile.avatar ? (
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-[#E15B88] shrink-0">
                <img
                  src={adminProfile.avatar}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FCE8F0] text-[#B73262] border-2 border-[#E15B88] font-bold text-xs flex items-center justify-center shrink-0">
                {initialLetter}
              </div>
            )}

            <div className="hidden lg:block text-left">
              <h4 className="text-xs font-bold text-[#1A1A1A] leading-tight">
                {displayName}
              </h4>
              {displayRole && (
                <span className="text-[10px] text-[#8E8E93]">{displayRole}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}