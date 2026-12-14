'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

export default function SignupFormCard({
  formData,
  loading,
  errorMsg,
  successMsg,
  onChange,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-[440px] rounded-[28px] bg-[#FBF6F4]/78 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(30,27,46,0.12)] px-7 py-9 sm:px-10 sm:py-10 relative">
      {/* Heading */}
      <div className="mb-7 text-center">
        <h1 className="font-serif text-2xl sm:text-[26px] font-normal tracking-wide text-[#1E1E24] uppercase">
          Create Your Account
        </h1>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="mb-5 p-3 rounded-xl bg-red-50/90 border border-red-200 text-red-700 text-xs font-medium text-center">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Signup Form */}
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Full Name Input */}
        <div className="relative">
          <input
            type="text"
            name="fullName"
            required
            aria-label="Full Name"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={onChange}
            className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#5E5552]">
            <User size={17} />
          </div>
        </div>

        {/* Email Input */}
        <div className="relative">
          <input
            type="email"
            name="email"
            required
            aria-label="Email Address"
            placeholder="Email Address"
            value={formData.email}
            onChange={onChange}
            className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#5E5552]">
            <Mail size={17} />
          </div>
        </div>

        {/* Password Input */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            required
            minLength={8}
            aria-label="Password"
            placeholder="Password (min. 8 characters)"
            value={formData.password}
            onChange={onChange}
            className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5E5552] hover:text-[#1E1E24] cursor-pointer"
          >
            {showPassword ? <EyeOff size={17} /> : <Lock size={17} />}
          </button>
        </div>

        {/* Terms & Conditions Checkbox */}
        <div className="pt-0.5">
          <label
            htmlFor="agreeToTerms"
            className="inline-flex items-start gap-2 text-xs text-[#4E4644] leading-relaxed cursor-pointer select-none"
          >
            <input
              id="agreeToTerms"
              name="agreeToTerms"
              type="checkbox"
              checked={formData.agreeToTerms}
              onChange={onChange}
              className="w-3.5 h-3.5 mt-0.5 rounded border-[#8C7B78]/60 accent-[#C44D73] cursor-pointer shrink-0"
            />
            <span>
              I agree to the{' '}
              <Link
                href="/terms"
                className="font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D]"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy"
                className="font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D]"
              >
                Privacy Policy
              </Link>
            </span>
          </label>
        </div>

        {/* Pill Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF587E] to-[#B74368] hover:from-[#C24B71] hover:to-[#A43659] text-white text-sm font-medium tracking-wider uppercase shadow-[0_10px_24px_rgba(183,67,104,0.32)] flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>Sending OTP...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </div>
      </form>

      {/* Sign In Link */}
      <p className="mt-7 text-center text-xs sm:text-[13px] text-[#3B3331]">
        Already have a <span className="font-semibold tracking-wide">LUMIÈRE</span>{' '}
        account?{' '}
        <Link
          href="/login"
          className="font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D] transition-colors"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}