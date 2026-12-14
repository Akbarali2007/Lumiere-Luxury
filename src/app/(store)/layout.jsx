import React, { Suspense } from 'react';
import PromoBannersRow from '@/components/home/Footbanners';
import NewsletterSection from '@/components/home/NewsletterSection';
import Navbar from '@/components/Navbar';

export default function StoreLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Store Navbar wrapped in Suspense for usePathname() */}
      <Suspense
        fallback={
          <header className="w-full h-16 bg-white border-b border-[#F3E5E9] sticky top-0 z-50" />
        }
      >
        <Navbar />
      </Suspense>

      {/* 2. Store Pages Content */}
      <main className="flex-grow">
        {children}
      </main>

      <NewsletterSection />
      <PromoBannersRow />
    </div>
  );
}