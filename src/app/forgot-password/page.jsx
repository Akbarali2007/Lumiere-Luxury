'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';
import AuthHeader from '@/components/auth/AuthHeader';
import ForgotPasswordCard from '@/components/auth/ForgotPasswordCard';
import AuthFooter from '@/components/auth/AuthFooter';

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState('email'); // 'email' | 'password' | 'otp'
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const redirectTimerRef = useRef(null);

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

  // Step 1: Email submit -> Change Password step show hoga
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSuccessMsg('');

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Email address zaroori hai.');
      return;
    }

    setLoading(true);
    try {
      await API.post(
        '/auth/forgot-password',
        { email: cleanEmail },
        { withCredentials: true }
      );

      setEmail(cleanEmail);
      setNewPassword('');
      setConfirmPassword('');
      setStep('password');
    } catch (err) {
      setErrorMsg(err?.message || 'Email check karne mein masla aaya.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: New Password submit -> OTP bhejega aur OTP step show hoga (DB mein password abhi update nahi hoga)
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSuccessMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('New password kam az kam 8 characters ka hona chahiye.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password aur confirm password match nahi kar rahe.');
      return;
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    setLoading(true);

    try {
      const response = await API.post(
        '/auth/request-password-otp',
        { email: cleanEmail, newPassword },
        { withCredentials: true }
      );

      setOtpDigits(['', '', '', '', '', '']);
      setStep('otp');
      setCooldown(60);
      setInfoMsg(
        response?.data?.message ||
          response?.message ||
          'OTP aapke email par bhej diya gaya hai. OTP verify hone par password update hoga.'
      );
    } catch (err) {
      setErrorMsg(err?.message || 'OTP bhejne mein masla aaya.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !newPassword) {
      setErrorMsg('Dobara password enter kar ke OTP mangwayein.');
      return;
    }

    setResending(true);
    setErrorMsg('');
    setInfoMsg('');

    try {
      const response = await API.post(
        '/auth/request-password-otp',
        { email: cleanEmail, newPassword },
        { withCredentials: true }
      );

      setOtpDigits(['', '', '', '', '', '']);
      setCooldown(60);
      setInfoMsg(
        response?.data?.message ||
          response?.message ||
          'Naya OTP aapke email par bhej diya gaya hai.'
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Dobara OTP bhejne mein masla aaya.');
    } finally {
      setResending(false);
    }
  };

  // Step 3: Verify OTP -> Tab password database mein update hoga
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSuccessMsg('');

    const cleanEmail = String(email || '').trim().toLowerCase();
    const otp = otpDigits.join('');

    if (otp.length !== 6) {
      setErrorMsg('Meherbani kar ke poora 6-digit OTP code enter karein.');
      return;
    }

    setLoading(true);
    try {
      const response = await API.post(
        '/auth/verify-reset-otp',
        { email: cleanEmail, otp },
        { withCredentials: true }
      );

      setSuccessMsg(
        response?.data?.message ||
          response?.message ||
          'OTP verify ho gaya aur password update ho chuka hai! Login page par ja rahe hain...'
      );

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }

      redirectTimerRef.current = setTimeout(() => {
        router.push('/login');
      }, 1000);
    } catch (err) {
      setErrorMsg(
        err?.message || 'OTP verification fail ho gayi. Purana password abhi bhi active hai.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep('email');
    setNewPassword('');
    setConfirmPassword('');
    setOtpDigits(['', '', '', '', '', '']);
    setErrorMsg('');
    setInfoMsg('');
    setSuccessMsg('');
  };

  const handleBackToPassword = () => {
    setStep('password');
    setOtpDigits(['', '', '', '', '', '']);
    setErrorMsg('');
    setInfoMsg('');
    setSuccessMsg('');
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
        <ForgotPasswordCard
          step={step}
          email={email}
          newPassword={newPassword}
          confirmPassword={confirmPassword}
          otpDigits={otpDigits}
          loading={loading}
          resending={resending}
          cooldown={cooldown}
          errorMsg={errorMsg}
          infoMsg={infoMsg}
          successMsg={successMsg}
          onEmailChange={(e) => setEmail(e.target.value)}
          onNewPasswordChange={(e) => setNewPassword(e.target.value)}
          onConfirmPasswordChange={(e) => setConfirmPassword(e.target.value)}
          onDigitChange={handleDigitChange}
          onPaste={handlePaste}
          onEmailSubmit={handleEmailSubmit}
          onPasswordSubmit={handlePasswordSubmit}
          onResendOtp={handleResendOtp}
          onOtpSubmit={handleOtpSubmit}
          onBackToEmail={handleBackToEmail}
          onBackToPassword={handleBackToPassword}
        />
      </main>

      <AuthFooter />
    </div>
  );
}