import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#FDF8F9] text-[#1E1E24] px-4 py-12 font-sans">
      <div className="max-w-3xl mx-auto bg-white border border-[#F3E5E9] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#F3E5E9] pb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#B74368] font-semibold">
              Lumière Bags &amp; Fashion
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#1E1E24] mt-1">
              Privacy Policy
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
            Lumière respects your privacy and is committed to protecting the personal information you share with us.
          </p>
          <h2 className="text-base font-semibold text-[#1E1E24] pt-2">
            1. Information We Collect
          </h2>
          <p>
            We may collect your name, email address, contact details, and order information strictly to process orders, provide customer support, and improve your shopping experience.
          </p>
          <h2 className="text-base font-semibold text-[#1E1E24] pt-2">
            2. Cookies &amp; Authentication
          </h2>
          <p>
            Essential cookies and tokens are used to manage sessions, authentication, and core store functionality securely.
          </p>
        </section>
      </div>
    </main>
  );
}