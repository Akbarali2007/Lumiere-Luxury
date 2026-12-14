'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  ShieldCheck,
} from 'lucide-react';
import api from '@/services/api.js';

function extractCount(payload, listKeys = []) {
  if (!payload || typeof payload !== 'object') return 0;

  if (typeof payload.count === 'number') return Math.max(0, payload.count);
  if (typeof payload.totalCount === 'number') {
    return Math.max(0, payload.totalCount);
  }

  for (const key of listKeys) {
    const arr = payload[key];
    if (Array.isArray(arr)) {
      if (key === 'items') {
        return arr.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0);
      }
      return arr.length;
    }
  }

  return 0;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth States (User aur Admin dono ke liye)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const userIdRef = useRef('');

  // Dynamic Cart & Wishlist Counts
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Search States
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const resetGuestState = useCallback(() => {
    userIdRef.current = '';
    setIsLoggedIn(false);
    setUserRole(null);
    setCartCount(0);
    setWishlistCount(0);
  }, []);

  const syncUserCounts = useCallback(async (userId) => {
    if (!userId) {
      setCartCount(0);
      setWishlistCount(0);
      return;
    }

    try {
      const [cartRes, wishlistRes] = await Promise.allSettled([
        api.get(`/cart/${userId}`, {
          withCredentials: true,
          skipErrorLog: true,
        }),
        api.get(`/wishlist/${userId}`, {
          withCredentials: true,
          skipErrorLog: true,
        }),
      ]);

      if (cartRes.status === 'fulfilled') {
        const cartBody = cartRes.value?.data ?? cartRes.value;
        const cartObj = cartBody?.cart ?? cartBody?.data ?? cartBody;
        setCartCount(extractCount(cartObj, ['items', 'products']));
      } else {
        setCartCount(0);
      }

      if (wishlistRes.status === 'fulfilled') {
        const wishBody = wishlistRes.value?.data ?? wishlistRes.value;
        const wishObj = wishBody?.wishlist ?? wishBody?.data ?? wishBody;
        setWishlistCount(
          extractCount(wishObj, ['items', 'products', 'wishlist'])
        );
      } else {
        setWishlistCount(0);
      }
    } catch {
      setCartCount(0);
      setWishlistCount(0);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const checkAuthAndCounts = async () => {
      try {
        const res = await api.get('/auth/me', {
          withCredentials: true,
          skipErrorLog: true,
        });
        const result = res?.data ?? res;
        const userObj = result?.data ?? result?.user ?? result;
        const resolvedId = String(
          userObj?._id || userObj?.id || userObj?.userId || ''
        );
        const resolvedRole = userObj?.role || 'user';

        if (!active) return;

        if (resolvedId || (userObj && typeof userObj === 'object' && userObj.email)) {
          userIdRef.current = resolvedId;
          setIsLoggedIn(true);
          setUserRole(resolvedRole);
          if (resolvedId) {
            await syncUserCounts(resolvedId);
          } else {
            setCartCount(0);
            setWishlistCount(0);
          }
        } else {
          resetGuestState();
        }
      } catch {
        if (!active) return;
        resetGuestState();
      } finally {
        if (active) {
          setLoadingAuth(false);
        }
      }
    };

    checkAuthAndCounts();

    return () => {
      active = false;
    };
  }, [pathname, syncUserCounts, resetGuestState]);

  useEffect(() => {
    const handleBagUpdate = async () => {
      if (!userIdRef.current) {
        setCartCount(0);
        setWishlistCount(0);
        return;
      }
      await syncUserCounts(userIdRef.current);
    };

    window.addEventListener('lumiere:bag-updated', handleBagUpdate);
    return () => {
      window.removeEventListener('lumiere:bag-updated', handleBagUpdate);
    };
  }, [syncUserCounts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const profileHref = userRole === 'admin' ? '/dashboard' : '/profile';

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/shop' },
    { name: 'New Arrivals', href: '/new-arrivals' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <header className="w-full bg-[#FFFFFF] border-b border-[#F3E5E9] sticky top-0 z-50 shadow-sm">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-16 h-16 flex items-center justify-between">
        {/* 1. Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex items-center gap-3">
            <img
              src="/Main-Logo.png"
              alt="Lumière Logo"
              className="w-12 h-12 object-contain"
            />
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-bold tracking-tight text-[#1A1A1A] leading-none">
                Lumière
              </span>
              <span className="text-[9px] font-semibold tracking-widest text-[#8E8E93] uppercase mt-0.5">
                Bags & Fashion
              </span>
            </div>
          </div>
        </Link>

        {/* 2. Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`relative text-sm font-medium transition-colors py-2 ${
                  isActive
                    ? 'text-[#E15B88]'
                    : 'text-[#4A4A4A] hover:text-[#E15B88]'
                }`}
              >
                {link.name}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#E15B88] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* 3. Right Action Icons */}
        <div className="hidden md:flex items-center space-x-4 text-[#333333]">
          <div className="relative flex items-center">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-[#FDF8F9] border border-[#F3E5E9] rounded-full px-3 py-1.5 transition-all"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bags, fashion..."
                  autoFocus
                  className="bg-transparent text-sm text-[#1A1A1A] placeholder-[#8E8E93] focus:outline-none w-44 lg:w-56"
                />
                <button
                  type="submit"
                  className="text-[#E15B88] hover:text-[#c94a75] px-1"
                >
                  <Search size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="text-[#8E8E93] hover:text-[#1A1A1A] ml-1"
                >
                  <X size={16} />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="p-2 hover:bg-[#FDF8F9] rounded-full text-[#4A4A4A] hover:text-[#E15B88] transition-colors"
              >
                <Search size={20} strokeWidth={1.75} />
              </button>
            )}
          </div>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 hover:bg-[#FDF8F9] rounded-full text-[#4A4A4A] hover:text-[#E15B88] transition-colors"
          >
            <Heart size={20} strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-[#E15B88] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative p-2 hover:bg-[#FDF8F9] rounded-full text-[#4A4A4A] hover:text-[#E15B88] transition-colors"
          >
            <ShoppingBag size={20} strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-[#E15B88] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            )}
          </Link>

          {!loadingAuth &&
            (isLoggedIn ? (
              <Link
                href={profileHref}
                title={userRole === 'admin' ? 'Admin Dashboard' : 'My Profile'}
                aria-label="Profile"
                className="relative ml-2 w-9 h-9 rounded-full overflow-visible border border-[#EBE1E5] hover:ring-2 hover:ring-[#E15B88] transition-all"
              >
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="User Profile"
                  className="w-full h-full object-cover rounded-full"
                />
                {userRole === 'admin' && (
                  <span
                    className="absolute -bottom-1 -right-1 bg-[#E15B88] text-white rounded-full p-0.5 shadow-sm"
                    title="Admin"
                  >
                    <ShieldCheck size={12} />
                  </span>
                )}
              </Link>
            ) : (
              <Link
                href="/login"
                className="ml-2 px-5 py-2 rounded-full bg-[#E15B88] hover:bg-[#c94a75] text-white text-sm font-medium transition-colors shadow-xs"
              >
                Login
              </Link>
            ))}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center space-x-3">
          <Link href="/cart" className="relative p-2 text-[#4A4A4A]">
            <ShoppingBag size={20} strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 min-w-4 h-4 px-1 bg-[#E15B88] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#4A4A4A] hover:text-[#E15B88]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#F3E5E9] px-4 pt-3 pb-6 space-y-4">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-[#FDF8F9] border border-[#F3E5E9] rounded-full px-3.5 py-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="bg-transparent text-sm text-[#1A1A1A] placeholder-[#8E8E93] focus:outline-none w-full"
            />
            <button type="submit" className="text-[#E15B88] pl-2">
              <Search size={18} />
            </button>
          </form>

          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-medium ${
                  pathname === link.href
                    ? 'bg-[#FDE8EE] text-[#E15B88]'
                    : 'text-[#4A4A4A] hover:bg-gray-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-[#F3E5E9] flex items-center justify-around">
            <Link
              href="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="relative flex items-center gap-2 text-sm text-[#4A4A4A]"
            >
              <Heart size={18} />
              <span>Wishlist</span>
              {wishlistCount > 0 && (
                <span className="px-1.5 py-0.5 bg-[#E15B88] text-white text-[10px] font-bold rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {!loadingAuth &&
              (isLoggedIn ? (
                <Link
                  href={profileHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-medium text-[#E15B88]"
                >
                  {userRole === 'admin' ? (
                    <ShieldCheck size={18} />
                  ) : (
                    <User size={18} />
                  )}
                  {userRole === 'admin' ? 'Admin Panel' : 'Profile'}
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-5 py-1.5 rounded-full bg-[#E15B88] text-white text-sm font-medium"
                >
                  Login
                </Link>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}