'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from '@/components/dashboard/Header';
import Footer from '@/components/dashboard/Footer';
import API from '@/services/api';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let isMounted = true;

    const checkAdminAuth = async () => {
      try {
        const response = await API.get('/auth/me', {
          withCredentials: true,
          skipErrorLog: true,
        });

        const user =
          response?.data?.user ||
          response?.user ||
          response?.data ||
          null;

        if (!isMounted) return;

        if (!user || user.role !== 'admin') {
          router.replace('/login');
          return;
        }

        setAuthorized(true);
      } catch {
        if (isMounted) {
          router.replace('/login');
        }
      }
    };

    checkAdminAuth();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#0F1722] flex items-center justify-center px-4 text-white">
        <p className="text-sm font-medium animate-pulse text-center">
          Verifying Admin Access...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FDF8F9] flex overflow-x-hidden">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 w-full min-w-0 px-3.5 py-4 sm:px-6 sm:py-6 lg:p-4">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}