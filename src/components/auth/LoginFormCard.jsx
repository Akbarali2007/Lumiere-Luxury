'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  MailCheck,
} from 'lucide-react';

export default function LoginFormCard({
  formData,
  loading,
  errorMsg,
  successMsg,
  requiresVerification = false,
  onOpenOtpVerify,
  onChange,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-[440px] rounded-[28px] bg-[#FBF6F4]/78 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(30,27,46,0.12)] px-7 py-9 sm:px-10 sm:py-10 relative">
      {/* Heading */}
      <div className="mb-7 text-center">
        <h1 className="font-serif text-2xl sm:text-[26px] font-normal tracking-wide text-[#1E1E24] uppercase">
          Sign In to Your Account
        </h1>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50/95 border border-red-200 text-red-700 text-xs font-medium text-center space-y-2.5">
          <p>{errorMsg}</p>
          {requiresVerification && typeof onOpenOtpVerify === 'function' && (
            <button
              type="button"
              onClick={onOpenOtpVerify}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#B74368] hover:bg-[#A43659] text-white text-xs font-medium tracking-wide transition-colors cursor-pointer"
            >
              <MailCheck size={14} />
              <span>Verify Email with OTP</span>
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-center gap-2">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={onSubmit} className="space-y-4">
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
            aria-label="Password"
            placeholder="Password"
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

        {/* Remember Me & Forgot Password Row */}
        <div className="flex items-center justify-between pt-0.5">
          <label
            htmlFor="rememberMe"
            className="inline-flex items-center gap-2 text-xs text-[#4E4644] cursor-pointer select-none"
          >
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={onChange}
              className="w-3.5 h-3.5 rounded border-[#8C7B78]/60 accent-[#C44D73] cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D] transition-colors"
          >
            Forgot Password?
          </Link>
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
                <span>Signing In...</span>
              </>
            ) : (
              <span>Log In</span>
            )}
          </button>
        </div>
      </form>

      {/* Sign Up Link */}
      <p className="mt-7 text-center text-xs sm:text-[13px] text-[#3B3331]">
        New to <span className="font-serif tracking-wide">Lumière</span>?{' '}
        <Link
          href="/signup"
          className="font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D] transition-colors"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}