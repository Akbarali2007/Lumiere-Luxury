'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import API from '@/services/api';
import LoginFormCard from '@/components/auth/LoginFormCard';
import AuthFooter from '@/components/auth/AuthFooter';
import AuthHeader from '@/components/auth/AuthHeader';

const PENDING_EMAIL_KEY = 'lumiere_pending_otp_email';

function resolveUserRole(payload) {
  return (
    payload?.data?.role ||
    payload?.user?.role ||
    payload?.data?.user?.role ||
    payload?.role ||
    'user'
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [requiresVerification, setRequiresVerification] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const redirectTimerRef = useRef(null);

  useEffect(() => {
    if (searchParams.get('verified') === '1') {
      setSuccessMsg('Email verify ho chuki hai! Ab apne account mein login karein.');
    }
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setRequiresVerification(false);
    setLoading(true);

    const normalizedEmail = String(formData.email || '').trim().toLowerCase();

    try {
      const payload = {
        email: normalizedEmail,
        password: formData.password,
        rememberMe: formData.rememberMe,
      };

      const response = await API.post('/auth/login', payload, {
        withCredentials: true,
      });

      setSuccessMsg('Login successful! Redirecting...');
      window.dispatchEvent(new Event('lumiere:bag-updated'));
      router.refresh();

      const role = resolveUserRole(response);

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }

      redirectTimerRef.current = setTimeout(() => {
        router.push(role === 'admin' ? '/dashboard' : '/');
      }, 900);
    } catch (err) {
      const needsOtp =
        Boolean(err?.data?.requiresEmailVerification) ||
        /verify/i.test(String(err?.message || ''));

      setRequiresVerification(needsOtp);
      setErrorMsg(err?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToOtpPage = () => {
    const targetEmail = String(formData.email || '').trim().toLowerCase();
    if (targetEmail && typeof window !== 'undefined') {
      window.sessionStorage.setItem(PENDING_EMAIL_KEY, targetEmail);
    }
    router.push(
      targetEmail
        ? `/verify-otp?email=${encodeURIComponent(targetEmail)}`
        : '/verify-otp'
    );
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
        <LoginFormCard
          formData={formData}
          loading={loading}
          errorMsg={errorMsg}
          successMsg={successMsg}
          requiresVerification={requiresVerification}
          onOpenOtpVerify={handleGoToOtpPage}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </main>

      <AuthFooter />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}