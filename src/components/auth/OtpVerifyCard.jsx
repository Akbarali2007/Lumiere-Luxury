'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  MailCheck,
  RefreshCw,
  Loader2,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

export default function OtpVerifyCard({
  email,
  otpDigits,
  loading,
  resending,
  cooldown,
  errorMsg,
  successMsg,
  infoMsg,
  onDigitChange,
  onKeyDown,
  onPaste,
  onResend,
  onSubmit,
}) {
  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 80);

    return () => clearTimeout(timer);
  }, [email]);

  const handleInputChange = (index, e) => {
    const nextFocusIndex = onDigitChange(index, e.target.value);
    if (typeof nextFocusIndex === 'number' && inputRefs.current[nextFocusIndex]) {
      inputRefs.current[nextFocusIndex].focus();
    }
  };

  const handleInputKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (typeof onKeyDown === 'function') {
      onKeyDown(index, e);
    }
  };

  const handleInputPaste = (e) => {
    if (typeof onPaste === 'function') {
      const targetIdx = onPaste(e);
      if (typeof targetIdx === 'number' && targetIdx >= 0 && inputRefs.current[targetIdx]) {
        inputRefs.current[targetIdx].focus();
      }
    }
  };

  return (
    <div className="w-full max-w-[440px] rounded-[28px] bg-[#FBF6F4]/78 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(30,27,46,0.12)] px-7 py-9 sm:px-10 sm:py-10 relative">
      {/* Top Back Link */}
      <div className="mb-4">
        <Link
          href="/signup"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5552] hover:text-[#1E1E24] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Sign Up</span>
        </Link>
      </div>

      {/* Heading & Email Info */}
      <div className="mb-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[#FDE8EE] text-[#B74368] flex items-center justify-center mx-auto mb-3 shadow-xs">
          <MailCheck size={22} />
        </div>
        <h1 className="font-serif text-2xl sm:text-[26px] font-normal tracking-wide text-[#1E1E24] uppercase">
          Verify Email OTP
        </h1>
        <p className="mt-2 text-xs sm:text-[13px] text-[#4E4644] leading-relaxed">
          Hum ne 6-digit verification code bheja hai:
        </p>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-[#1E1E24] break-all">
          {email || 'your-email@example.com'}
        </p>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="mb-5 p-3 rounded-xl bg-red-50/90 border border-red-200 text-red-700 text-xs font-medium text-center">
          {errorMsg}
        </div>
      )}

      {infoMsg && (
        <div className="mb-5 p-3 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-800 text-xs font-medium text-center">
          {infoMsg}
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-center gap-2 text-center">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* OTP Form */}
      <form onSubmit={onSubmit} className="space-y-5">
        <div
          className="flex items-center justify-center gap-1.5 sm:gap-2"
          onPaste={handleInputPaste}
        >
          {otpDigits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`OTP digit ${index + 1}`}
              value={digit}
              onChange={(e) => handleInputChange(index, e)}
              onKeyDown={(e) => handleInputKeyDown(index, e)}
              className="w-10 h-12 sm:w-11 sm:h-12 text-center text-base font-bold text-[#1E1E24] bg-white/60 border border-[#8C7B78]/45 rounded-xl focus:outline-none focus:bg-white/90 focus:border-[#B6486D] transition-all"
            />
          ))}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading || Boolean(successMsg)}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF587E] to-[#B74368] hover:from-[#C24B71] hover:to-[#A43659] text-white text-sm font-medium tracking-wider uppercase shadow-[0_10px_24px_rgba(183,67,104,0.32)] flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>Verify & Save Account</span>
            )}
          </button>
        </div>
      </form>

      {/* Resend & Login Footer */}
      <div className="mt-6 pt-4 border-t border-[#8C7B78]/20 flex items-center justify-between text-xs text-[#4E4644]">
        <span>Code nahi mila?</span>
        <button
          type="button"
          onClick={onResend}
          disabled={cooldown > 0 || resending || loading || Boolean(successMsg)}
          className="inline-flex items-center gap-1.5 font-medium text-[#A84768] underline underline-offset-4 hover:text-[#8E2A4D] disabled:text-[#8E8E93] disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
        >
          <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
          {cooldown > 0
            ? `Resend in ${cooldown}s`
            : resending
            ? 'Sending...'
            : 'Resend OTP'}
        </button>
      </div>

      <p className="mt-5 text-center text-xs sm:text-[13px] text-[#3B3331]">
        Already verified?{' '}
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