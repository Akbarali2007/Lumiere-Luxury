'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import api from '@/services/api';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  Send,
  Settings,
  LogOut,
  Loader2,
  X,
} from 'lucide-react';

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Orders', href: '/dashboard/orders', icon: ShoppingBag },
    { name: 'Products', href: '/dashboard/products', icon: Package },
    { name: 'Customers', href: '/dashboard/customers', icon: Users },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Category', href: '/dashboard/category', icon: Send },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await api.post('/auth/logout', {}, { withCredentials: true });
      onClose();
      router.replace('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      onClose();
      router.replace('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const sidebarContent = (
    <aside className="w-72 max-w-[82vw] lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-[#0F1722] text-slate-300 flex flex-col justify-between h-full lg:h-screen border-r border-[#1E293B] font-sans select-none">
      {/* Top Section: Brand Logo & Stacked Navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-5 py-5 lg:px-6 lg:py-6 flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={onClose}
            title="Go to Home Page"
            className="flex items-center gap-3 group min-w-0"
          >
            <img
              src="/dashboard-logo.png"
              alt="Lumière Logo"
              className="w-10 h-10 lg:w-12 lg:h-12 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <div className="min-w-0">
              <h1 className="font-serif text-base lg:text-lg font-bold tracking-wide text-white leading-tight truncate">
                Lumière
              </h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium truncate">
                Bags & Fashion
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1A2634] transition-colors shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Stacked Nav Links */}
        <nav className="px-3 py-2 space-y-1.5">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#E15B88] text-white shadow-md shadow-[#E15B88]/25'
                    : 'text-slate-400 hover:text-white hover:bg-[#1A2634]'
                }`}
              >
                <IconComponent
                  size={18}
                  className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: User / Account Profile */}
      <div className="p-3.5 lg:p-4 border-t border-[#1E293B] shrink-0">
        <div className="bg-[#162231] border border-[#233245] rounded-2xl p-3 relative overflow-hidden group transition-colors hover:border-[#2E4158]">
          <div className="absolute -bottom-8 -right-8 w-20 h-20 bg-[#E15B88]/10 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center justify-between gap-2.5 relative z-10">
            <Link
              href="/dashboard/settings"
              onClick={onClose}
              className="flex items-center gap-3 min-w-0 flex-1"
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E15B88] to-[#9F3659] flex items-center justify-center text-white font-serif font-bold text-sm shadow-sm">
                  AA
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#162231] rounded-full" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">
                  Akbar Ali
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  Store Admin
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-[#E15B88] hover:bg-[#1F2E42] transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {isLoggingOut ? (
                <Loader2 size={16} className="animate-spin text-[#E15B88]" />
              ) : (
                <LogOut size={16} />
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">{sidebarContent}</div>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}