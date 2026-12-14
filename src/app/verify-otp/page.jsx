'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import API from '@/services/api';
import AuthHeader from '@/components/auth/AuthHeader';
import OtpVerifyCard from '@/components/auth/OtpVerifyCard';
import AuthFooter from '@/components/auth/AuthFooter';

const PENDING_EMAIL_KEY = 'lumiere_pending_otp_email';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const redirectTimerRef = useRef(null);

  useEffect(() => {
    const queryEmail = String(searchParams.get('email') || '')
      .trim()
      .toLowerCase();
    const savedEmail =
      typeof window !== 'undefined'
        ? String(window.sessionStorage.getItem(PENDING_EMAIL_KEY) || '')
            .trim()
            .toLowerCase()
        : '';

    const resolvedEmail = queryEmail || savedEmail;
    setEmail(resolvedEmail);

    if (resolvedEmail && typeof window !== 'undefined') {
      window.sessionStorage.setItem(PENDING_EMAIL_KEY, resolvedEmail);
    }
  }, [searchParams]);

  useEffect(() => {
    if (cooldown <= 0) return;

    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldown]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleDigitChange = (index, rawValue) => {
    const digitsOnly = String(rawValue || '').replace(/\D/g, '');

    if (!digitsOnly) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      setErrorMsg('');
      return index;
    }

    const chars = digitsOnly.slice(0, 6 - index).split('');
    const next = [...otpDigits];
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    setOtpDigits(next);
    setErrorMsg('');

    return Math.min(index + chars.length, 5);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    if (!pasted) return -1;

    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((digit, idx) => {
      next[idx] = digit;
    });
    setOtpDigits(next);
    setErrorMsg('');

    return Math.min(pasted.length - 1, 5);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setInfoMsg('');

    const cleanEmail = String(email || '').trim().toLowerCase();
    const otp = otpDigits.join('');

    if (!cleanEmail) {
      setErrorMsg('Email address nahi mila. Meherbani kar ke pehle signup karein.');
      return;
    }

    if (otp.length !== 6) {
      setErrorMsg('Meherbani kar ke poora 6-digit OTP code enter karein.');
      return;
    }

    setLoading(true);

    try {
      await API.post(
        '/auth/verify-email',
        { email: cleanEmail, otp },
        { withCredentials: true }
      );

      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
      }

      setSuccessMsg(
        'Email verify ho gayi aur aapka account save ho gaya hai! Login page par ja rahe hain...'
      );

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }

      redirectTimerRef.current = setTimeout(() => {
        router.push('/login?verified=1');
      }, 1000);
    } catch (err) {
      setErrorMsg(err?.message || 'OTP verification fail ho gayi. Dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Email address nahi mila. Dobara signup karein.');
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
    } catch (err) {
      setErrorMsg(err?.message || 'Dobara OTP bhejne mein masla aaya.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between text-[#1E1E24] font-sans overflow-hidden bg-[#EFE3DF]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02]"
        style={{
          backgroundImage: "url('/auth-bg.jpg')",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-[#F7ECE8]/35 pointer-events-none"
      />

      <AuthHeader />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <OtpVerifyCard
          email={email}
          otpDigits={otpDigits}
          loading={loading}
          resending={resending}
          cooldown={cooldown}
          errorMsg={errorMsg}
          successMsg={successMsg}
          infoMsg={infoMsg}
          onDigitChange={handleDigitChange}
          onPaste={handlePaste}
          onResend={handleResendOtp}
          onSubmit={handleVerifySubmit}
        />
      </main>

      <AuthFooter />
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={null}>
      <VerifyOtpContent />
    </Suspense>
  );
}