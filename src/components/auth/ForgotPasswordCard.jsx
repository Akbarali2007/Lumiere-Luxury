'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';

export default function ForgotPasswordCard({
  step, // 'email' | 'password' | 'otp'
  email,
  newPassword,
  confirmPassword,
  otpDigits,
  loading,
  resending,
  cooldown,
  errorMsg,
  infoMsg,
  successMsg,
  onEmailChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onDigitChange,
  onPaste,
  onEmailSubmit,
  onPasswordSubmit,
  onResendOtp,
  onOtpSubmit,
  onBackToEmail,
  onBackToPassword,
}) {
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [step]);

  const handleInputChange = (index, e) => {
    const nextIdx = onDigitChange(index, e.target.value);
    if (typeof nextIdx === 'number' && inputRefs.current[nextIdx]) {
      inputRefs.current[nextIdx].focus();
    }
  };

  const handleInputKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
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
      {/* Top Navigation */}
      <div className="mb-4 flex items-center justify-between">
        {step === 'email' && (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5552] hover:text-[#1E1E24] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Sign In</span>
          </Link>
        )}

        {step === 'password' && (
          <button
            type="button"
            onClick={onBackToEmail}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5552] hover:text-[#1E1E24] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Change Email</span>
          </button>
        )}

        {step === 'otp' && (
          <button
            type="button"
            onClick={onBackToPassword}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5552] hover:text-[#1E1E24] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Change Password</span>
          </button>
        )}
      </div>

      {/* Heading */}
      <div className="mb-6 text-center">
        <h1 className="font-serif text-2xl sm:text-[26px] font-normal tracking-wide text-[#1E1E24] uppercase">
          {step === 'email' && 'Forgot Password'}
          {step === 'password' && 'Change Password'}
          {step === 'otp' && 'Verify Email OTP'}
        </h1>
        <p className="mt-2 text-xs sm:text-[13px] text-[#4E4644] leading-relaxed">
          {step === 'email' &&
            'Apna registered email enter karein taake aap naya password set kar sakein.'}
          {step === 'password' &&
            `Naya password set karein (${email}). Is ke baad OTP bheja jayega.`}
          {step === 'otp' &&
            `6-digit OTP enter karein jo ${email} par bheja gaya hai.`}
        </p>
      </div>

      {/* Alerts */}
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

      {/* STEP 1: EMAIL ONLY */}
      {step === 'email' && (
        <form onSubmit={onEmailSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="email"
              name="email"
              required
              aria-label="Email Address"
              placeholder="Email Address"
              value={email}
              onChange={onEmailChange}
              className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
            />
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#5E5552]">
              <Mail size={17} />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF587E] to-[#B74368] hover:from-[#C24B71] hover:to-[#A43659] text-white text-sm font-medium tracking-wider uppercase shadow-[0_10px_24px_rgba(183,67,104,0.32)] flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <span>Continue</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: NEW PASSWORD & CONFIRM PASSWORD ONLY (NO CURRENT PASSWORD) */}
      {step === 'password' && (
        <form onSubmit={onPasswordSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
              name="newPassword"
              required
              minLength={8}
              aria-label="New Password"
              placeholder="New Password (min. 8 characters)"
              value={newPassword}
              onChange={onNewPasswordChange}
              className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5E5552] hover:text-[#1E1E24] cursor-pointer"
            >
              {showNewPassword ? <EyeOff size={17} /> : <Lock size={17} />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              required
              minLength={8}
              aria-label="Confirm New Password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={onConfirmPasswordChange}
              className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-white/55 border border-[#8C7B78]/45 text-sm text-[#1E1E24] placeholder-[#5E5552] focus:outline-none focus:bg-white/80 focus:border-[#B6486D] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5E5552] hover:text-[#1E1E24] cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff size={17} /> : <Lock size={17} />}
            </button>
          </div>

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
                <span>Change Password & Send OTP</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: OTP VERIFICATION */}
      {step === 'otp' && (
        <form onSubmit={onOtpSubmit} className="space-y-5">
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

          <div className="flex items-center justify-between text-xs text-[#4E4644]">
            <span>OTP verify hone par password update hoga</span>
            <button
              type="button"
              onClick={onResendOtp}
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

          <div className="pt-1">
            <button
              type="submit"
              disabled={loading || Boolean(successMsg)}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF587E] to-[#B74368] hover:from-[#C24B71] hover:to-[#A43659] text-white text-sm font-medium tracking-wider uppercase shadow-[0_10px_24px_rgba(183,67,104,0.32)] flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Verifying OTP...</span>
                </>
              ) : (
                <span>Verify OTP & Update Password</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}