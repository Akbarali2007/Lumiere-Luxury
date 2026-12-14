import React from 'react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#FDF8F9] text-[#1E1E24] px-4 py-12 font-sans">
      <div className="max-w-3xl mx-auto bg-white border border-[#F3E5E9] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#F3E5E9] pb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#B74368] font-semibold">
              Lumière Bags &amp; Fashion
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#1E1E24] mt-1">
              Terms &amp; Conditions
            </h1>
          </div>
          <Link
            href="/"
            className="text-xs sm:text-sm font-medium text-[#B74368] hover:underline shrink-0"
          >
            Back to Home
          </Link>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-[#4A4446]">
          <p>
            Welcome to Lumière. By accessing or using our storefront and services, you agree to abide by these terms and conditions.
          </p>
          <h2 className="text-base font-semibold text-[#1E1E24] pt-2">
            1. Orders &amp; Pricing
          </h2>
          <p>
            All product listings, availability, and prices are subject to change without prior notice. Order confirmation depends on stock availability and payment verification.
          </p>
          <h2 className="text-base font-semibold text-[#1E1E24] pt-2">
            2. Accounts &amp; Security
          </h2>
          <p>
            You are responsible for maintaining the confidentiality of your account credentials and all activities performed under your account.
          </p>
        </section>
      </div>
    </main>
  );
}