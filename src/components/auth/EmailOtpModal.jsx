'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MailCheck, RefreshCw, Loader2, X, CheckCircle2 } from 'lucide-react';
import API from '@/services/api';

export default function EmailOtpModal({
  isOpen,
  email,
  onClose,
  onVerified,
}) {
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!isOpen) return;

    setOtpDigits(['', '', '', '', '', '']);
    setErrorMsg('');
    setInfoMsg('');
    setCooldown(60);

    const focusTimer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 80);

    return () => clearTimeout(focusTimer);
  }, [isOpen, email]);

  useEffect(() => {
    if (!isOpen || cooldown <= 0) return;

    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, cooldown]);

  if (!isOpen) return null;

  const cleanEmail = String(email || '').trim().toLowerCase();

  const handleDigitChange = (index, rawValue) => {
    const digitsOnly = String(rawValue || '').replace(/\D/g, '');

    if (!digitsOnly) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      setErrorMsg('');
      return;
    }

    const chars = digitsOnly.slice(0, 6 - index).split('');
    const next = [...otpDigits];
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    setOtpDigits(next);
    setErrorMsg('');

    const nextFocusIndex = Math.min(index + chars.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    if (!pasted) return;

    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((digit, idx) => {
      next[idx] = digit;
    });
    setOtpDigits(next);
    setErrorMsg('');

    const targetIdx = Math.min(pasted.length - 1, 5);
    if (targetIdx >= 0) {
      inputRefs.current[targetIdx]?.focus();
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    const otp = otpDigits.join('');

    if (!cleanEmail) {
      setErrorMsg('Email address missing hai. Dobara form submit karein.');
      return;
    }

    if (otp.length !== 6) {
      setErrorMsg('Meherbani kar ke poora 6-digit OTP code enter karein.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setInfoMsg('');

    try {
      const response = await API.post(
        '/auth/verify-email',
        { email: cleanEmail, otp },
        { withCredentials: true }
      );

      window.dispatchEvent(new Event('lumiere:bag-updated'));

      if (typeof onVerified === 'function') {
        onVerified(response);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'OTP verification fail ho gayi. Dobara try karein.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;

    if (!cleanEmail) {
      setErrorMsg('Email address missing hai.');
      return;
    }

    setResending(true);
    setErrorMsg('');
    setInfoMsg('');

    try {
      const response = await API.post(
        '/auth/resend-otp',
        { email: cleanEmail },
        { withCredentials: true }
      );

      setOtpDigits(['', '', '', '', '', '']);
      setCooldown(60);
      setInfoMsg(
        response?.data?.message ||
          response?.message ||
          'Naya 6-digit OTP aapke email par bhej diya gaya hai.'
      );
      inputRefs.current[0]?.focus();
    } catch (err) {
      setErrorMsg(err?.message || 'Dobara OTP bhejne mein masla aaya.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1E24]/55 backdrop-blur-xs px-4"
    >
      <div className="w-full max-w-[420px] rounded-[28px] bg-[#FBF6F4]/95 backdrop-blur-xl border border-white/85 shadow-[0_24px_60px_rgba(30,27,46,0.22)] px-6 py-8 sm:px-8 sm:py-9 relative">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close verification modal"
          className="absolute top-4 right-4 p-2 rounded-full text-[#5E5552] hover:bg-white/70 hover:text-[#1E1E24] transition-colors disabled:opacity-50 cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-[#FDE8EE] text-[#B74368] flex items-center justify-center mb-3 shadow-xs">
            <MailCheck size={22} />
          </div>
          <h2
            id="otp-modal-title"
            className="font-serif text-xl sm:text-2xl font-normal tracking-wide text-[#1E1E24] uppercase"
          >
            Verify Your Email
          </h2>
          <p className="mt-1.5 text-xs sm:text-[13px] text-[#4E4644]">
            Hum ne ek 6-digit verification code bheja hai:
          </p>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-[#1E1E24] break-all">
            {cleanEmail}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-50/95 border border-red-200 text-red-700 text-xs font-medium text-center">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50/95 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-center gap-1.5 text-center">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleVerifySubmit} className="space-y-5">
          <div
            className="flex items-center justify-center gap-2"
            onPaste={handlePaste}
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
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-10 h-12 sm:w-11 sm:h-12 text-center text-base font-bold text-[#1E1E24] bg-white/75 border border-[#8C7B78]/45 rounded-xl focus:outline-none focus:bg-white focus:border-[#B6486D] transition-all"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF587E] to-[#B74368] hover:from-[#C24B71] hover:to-[#A43659] text-white text-sm font-medium tracking-wider uppercase shadow-[0_10px_24px_rgba(183,67,104,0.32)] flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>Verifying OTP...</span>
              </>
            ) : (
              <span>Verify & Continue</span>
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#8C7B78]/20 flex items-center justify-between text-xs text-[#4E4644]">
          <span>Code inbox ya spam mein check karein</span>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={cooldown > 0 || resending || submitting}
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
      </div>
    </div>
  );
}