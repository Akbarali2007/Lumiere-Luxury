'use client';

import React, { useState, useEffect } from 'react';
import { Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import StoreSettingsForm from '@/components/dashboard/settings/StoreSettingsForm';
import AdminSecurityForm from '@/components/dashboard/settings/AdminSecurityForm';

const INITIAL_SETTINGS = {
  storeName: 'Lumière Bags & Fashion',
  supportEmail: 'support@lumiereboutique.com',
  currency: 'USD ($)',
  storeDescription:
    'Exquisite luxury bags, dresses, heels, and fashion accessories crafted for timeless elegance.',
  adminName: '',
  adminEmail: '',
  currentPassword: '',
  newPassword: '',
};

const decodeJwtPayloadFromCookies = () => {
  if (typeof document === 'undefined' || !document.cookie) return null;

  const cookies = document.cookie.split(';').map((item) => item.trim());
  const tokenKeys = ['token', 'jwt', 'accessToken', 'adminToken', 'authToken'];

  for (const cookieStr of cookies) {
    const eqIndex = cookieStr.indexOf('=');
    if (eqIndex === -1) continue;

    const key = cookieStr.slice(0, eqIndex).trim();
    const value = cookieStr.slice(eqIndex + 1).trim();

    if (tokenKeys.includes(key) || key.toLowerCase().includes('token')) {
      const parts = value.split('.');
      if (parts.length !== 3) continue;

      try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(
          base64.length + ((4 - (base64.length % 4)) % 4),
          '='
        );
        const jsonPayload = decodeURIComponent(
          atob(padded)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const payload = JSON.parse(jsonPayload);
        const userObj = payload?.user || payload?.admin || payload;

        if (userObj && (userObj.name || userObj.email || userObj.fullName)) {
          return {
            name: userObj.name || userObj.fullName || userObj.adminName || '',
            email: userObj.email || userObj.adminEmail || '',
          };
        }
      } catch {
        // Ignore invalid or non-JSON JWT payloads
      }
    }
  }

  return null;
};

export default function SettingsDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success',
  });
  const [formData, setFormData] = useState(INITIAL_SETTINGS);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message: String(message || ''), type });
    setTimeout(
      () => setToast({ show: false, message: '', type: 'success' }),
      3500
    );
  };

  const loadAdminProfile = async () => {
    try {
      setLoading(true);

      const savedStore =
        typeof window !== 'undefined'
          ? JSON.parse(localStorage.getItem('lumiere_store_settings') || '{}')
          : {};

      const jwtCookieUser = decodeJwtPayloadFromCookies();

      const response = await api.get('/admin/profile', {
        withCredentials: true,
      });
      const admin =
        response?.data?.admin ||
        response?.data?.user ||
        response?.admin ||
        response?.data ||
        {};

      setFormData((prev) => ({
        ...prev,
        ...savedStore,
        adminName:
          admin.name ||
          admin.fullName ||
          admin.adminName ||
          jwtCookieUser?.name ||
          prev.adminName,
        adminEmail:
          admin.email ||
          admin.adminEmail ||
          jwtCookieUser?.email ||
          prev.adminEmail,
        currentPassword: '',
        newPassword: '',
      }));
    } catch (error) {
      console.error('Error fetching admin profile:', error);
      const jwtCookieUser = decodeJwtPayloadFromCookies();
      if (jwtCookieUser?.name || jwtCookieUser?.email) {
        setFormData((prev) => ({
          ...prev,
          adminName: jwtCookieUser.name || prev.adminName,
          adminEmail: jwtCookieUser.email || prev.adminEmail,
        }));
      }
      showToast(
        error?.response?.data?.message ||
          error?.data?.message ||
          'Failed to load admin profile.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);

      const storePreferences = {
        storeName: formData.storeName,
        supportEmail: formData.supportEmail,
        currency: formData.currency,
        storeDescription: formData.storeDescription,
      };
      localStorage.setItem(
        'lumiere_store_settings',
        JSON.stringify(storePreferences)
      );

      if (formData.currentPassword || formData.newPassword) {
        if (!formData.currentPassword || !formData.newPassword) {
          showToast('Please enter both current and new password.', 'error');
          setSubmitting(false);
          return;
        }

        if (formData.newPassword.length < 6) {
          showToast('New password must be at least 6 characters long.', 'error');
          setSubmitting(false);
          return;
        }

        const res = await api.put(
          '/admin/update-password',
          {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
          },
          { withCredentials: true }
        );

        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
        }));

        showToast(
          res?.data?.message ||
            res?.message ||
            'Password and settings updated successfully!',
          'success'
        );
      } else {
        showToast('Store settings saved successfully!', 'success');
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      showToast(
        error?.response?.data?.message ||
          error?.data?.message ||
          'Failed to update password.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-segment="dashboard-settings"
      className="min-h-screen bg-slate-50 text-slate-800 p-6 lg:p-8 font-sans"
    >
      {toast.show && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-white border-emerald-200 text-emerald-800 shadow-emerald-950/5'
              : 'bg-white border-pink-200 text-pink-800 shadow-pink-950/5'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="text-emerald-500" />
          ) : (
            <AlertCircle size={18} className="text-[#E15B88]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {loading ? (
        <div className="max-w-4xl bg-white border border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-slate-500 shadow-sm">
          <Loader2 size={28} className="animate-spin text-[#E15B88]" />
          <p className="text-sm">Loading admin profile...</p>
        </div>
      ) : (
        <form onSubmit={handleSaveSettings} className="space-y-4 max-w-7xl">
          <StoreSettingsForm formData={formData} onChange={handleChange} />
          <AdminSecurityForm formData={formData} onChange={handleChange} />

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#E15B88] hover:bg-[#D14B78] shadow-md shadow-[#E15B88]/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              <Save size={16} />
              <span>{submitting ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}