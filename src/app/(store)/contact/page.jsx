'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { fetchContactInfo } from '@/services/contactServices.js';
import ContactInfoPanel from '@/components/contact/ContactInfoPanel';
import ContactMessageForm from '@/components/contact/ContactMessageForm';
import ContactTrustStrip from '@/components/contact/ContactTrustStrip';

export default function ContactPage() {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const messageInputRef = useRef(null);

  const loadContactInfo = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchContactInfo();
      setContactData(response?.data || response || null);
    } catch (err) {
      setError(
        err?.message ||
          'Contact information could not be loaded from the server.'
      );
      setContactData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContactInfo();
  }, [loadContactInfo]);

  const handleOpenLiveChat = () => {
    messageInputRef.current?.focus();
  };

  const trustFeatures = Array.isArray(contactData?.trustFeatures)
    ? contactData.trustFeatures
    : [];

  return (
    <section className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] py-10 px-4 sm:px-6 lg:px-16 font-sans">
      <div className="max-w-8xl mx-auto space-y-12">
        {error && (
          <div className="px-4 py-3 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] text-xs sm:text-sm text-[#9E3456] flex items-center justify-between gap-4">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadContactInfo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#9E3456] font-semibold border border-[#F5C6D6] hover:bg-[#FCE7F3] shrink-0 cursor-pointer"
            >
              <FiRefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <ContactInfoPanel
            contactData={contactData}
            loading={loading}
            onOpenLiveChat={handleOpenLiveChat}
          />
          <ContactMessageForm
            messageInputRef={messageInputRef}
            formConfig={contactData?.form}
          />
        </div>

        <ContactTrustStrip features={trustFeatures} loading={loading} />
      </div>
    </section>
  );
}