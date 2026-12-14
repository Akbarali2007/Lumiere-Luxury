'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';
import AuthHeader from '@/components/auth/AuthHeader';
import SignupFormCard from '@/components/auth/SignupFormCard';
import AuthFooter from '@/components/auth/AuthFooter';

const PENDING_EMAIL_KEY = 'lumiere_pending_otp_email';

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    agreeToTerms: false,
  });

  const redirectTimerRef = useRef(null);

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

    if (!formData.agreeToTerms) {
      setErrorMsg('Please accept the Terms & Conditions to proceed.');
      return;
    }

    const cleanName = String(formData.fullName || '').trim();
    const cleanEmail = String(formData.email || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !formData.password) {
      setErrorMsg('Name, email aur password zaroori hain.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: cleanName,
        email: cleanEmail,
        password: formData.password,
      };

      const response = await API.post('/auth/signup', payload, {
        withCredentials: true,
      });

      const targetEmail = String(
        response?.data?.email || response?.email || cleanEmail
      )
        .trim()
        .toLowerCase();

      if (typeof window !== 'undefined' && targetEmail) {
        window.sessionStorage.setItem(PENDING_EMAIL_KEY, targetEmail);
      }

      setSuccessMsg(
        response?.data?.message ||
          response?.message ||
          'OTP aapke email par bhej diya gaya hai. Verification page par ja rahe hain...'
      );

      setFormData({
        fullName: '',
        email: '',
        password: '',
        agreeToTerms: false,
      });

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }

      redirectTimerRef.current = setTimeout(() => {
        router.push(`/verify-otp?email=${encodeURIComponent(targetEmail)}`);
      }, 600);
    } catch (err) {
      setErrorMsg(err?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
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
        <SignupFormCard
          formData={formData}
          loading={loading}
          errorMsg={errorMsg}
          successMsg={successMsg}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </main>

      <AuthFooter />
    </div>
  );
}