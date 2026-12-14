'use client';

import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Great_Vibes } from 'next/font/google';

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: ['400'],
});

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="w-full py-2 lg:py-2 bg-white">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#8E325D] via-[#B84A7B] to-[#E67FA8] shadow-[0_10px_30px_rgba(184,74,123,0.18)] px-6 py-7 sm:px-10 sm:py-8">
          {/* Optional Background Banner Image (agar aapke paas banner image ho to /newsletter-bg.jpg set karein) */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay pointer-events-none"
          />

          {/* Subtle Left & Right Botanical Line Art Accents */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="hidden sm:block absolute -left-4 -bottom-6 w-40 h-40 text-white/20 pointer-events-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M25 165 C45 120, 80 85, 130 55" />
            <path d="M55 115 C35 100, 25 75, 38 55 C55 62, 65 88, 55 115 Z" />
            <path d="M82 88 C75 62, 88 38, 112 32 C118 52, 105 78, 82 88 Z" />
            <circle cx="115" cy="95" r="18" />
            <path d="M103 95 C103 85, 127 85, 127 95 C127 105, 103 105, 103 95 Z" />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 160 160"
            className="hidden md:block absolute right-36 -bottom-6 w-32 h-32 text-white/15 pointer-events-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M20 145 C45 105, 75 75, 115 48" />
            <path d="M48 102 C30 88, 25 65, 38 48 C52 55, 58 78, 48 102 Z" />
            <path d="M74 76 C68 54, 80 34, 100 28 C105 46, 94 68, 74 76 Z" />
          </svg>

          {/* Main Content Row */}
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Left Copy */}
            <div className="text-center lg:text-left max-w-md shrink-0">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Join Our Newsletter
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1 leading-relaxed">
                Be the first to know about new arrivals, exclusive offers, and
                fashion tips.
              </p>
            </div>

            {/* Center Pill Email Input + Dark Berry Submit Button */}
            <div className="w-full max-w-md">
              {submitted ? (
                <div className="flex items-center justify-center gap-2 bg-white text-[#7A284E] px-5 py-3 rounded-full text-xs sm:text-sm font-semibold shadow-md">
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                  <span>Thanks for subscribing to our newsletter!</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex items-center bg-white rounded-full p-1.5 shadow-md"
                >
                  <Mail
                    size={17}
                    className="text-slate-400 ml-3.5 mr-2.5 shrink-0"
                    strokeWidth={1.8}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none py-1.5"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="w-9 h-9 rounded-full bg-[#7A284E] hover:bg-[#621E3E] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <ArrowRight size={16} strokeWidth={2.2} />
                  </button>
                </form>
              )}
            </div>

            {/* Right Handwritten Callout ("Stay Stylish Stay Updated") */}
            <div className="hidden xl:flex flex-col items-center justify-center text-white select-none shrink-0 pr-2">
              <div
                className={`${greatVibes.className} text-3xl leading-[1.05] text-center -rotate-6 drop-shadow-xs`}
              >
                <span className="block">Stay Stylish</span>
                <span className="block">Stay Updated</span>
              </div>
              <span className="text-xs mt-1 -rotate-6 opacity-90">♡</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}