'use client';

import React, { useState } from 'react';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { submitContactMessage } from '@/services/contactServices.js';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subjectOrOrder: '',
  message: '',
};

export default function ContactMessageForm({ messageInputRef, formConfig }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const title = formConfig?.title || 'Send Us a Message';
  const submitLabel = formConfig?.submitLabel || 'Send Message';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submittedMsg) setSubmittedMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittedMsg('');
    setFieldErrors({});

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.message.trim()
    ) {
      setErrorMsg('Please fill in your Full Name, Email Address, and Message.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitContactMessage({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        subjectOrOrder: formData.subjectOrOrder.trim(),
        message: formData.message.trim(),
      });

      setSubmittedMsg(
        response?.message || 'Your message has been sent successfully.'
      );
      setFormData(INITIAL_FORM);
    } catch (err) {
      setErrorMsg(
        err?.message || 'Unable to send your message right now. Please try again.'
      );
      if (err?.errors && typeof err.errors === 'object') {
        setFieldErrors(err.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-[#EFE6E2] shadow-[0_8px_28px_rgba(30,27,46,0.04)]">
      <h2 className="font-serif text-2xl sm:text-[28px] text-[#1E1E24] font-normal mb-5">
        {title}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name"
              aria-label="Full Name"
              disabled={submitting}
              className="w-full rounded-xl border border-[#D8CECA] bg-white px-4 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder:text-[#7A706D] focus:outline-none focus:border-[#9E2A52] transition-colors disabled:opacity-60"
            />
            {fieldErrors.fullName && (
              <p className="text-[11px] text-[#9E2A52] mt-1">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              aria-label="Email Address"
              disabled={submitting}
              className="w-full rounded-xl border border-[#D8CECA] bg-white px-4 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder:text-[#7A706D] focus:outline-none focus:border-[#9E2A52] transition-colors disabled:opacity-60"
            />
            {fieldErrors.email && (
              <p className="text-[11px] text-[#9E2A52] mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <input
            type="text"
            name="subjectOrOrder"
            value={formData.subjectOrOrder}
            onChange={handleChange}
            placeholder="Subject / Order Number (Optional)"
            aria-label="Subject / Order Number"
            disabled={submitting}
            className="w-full rounded-xl border border-[#D8CECA] bg-white px-4 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder:text-[#7A706D] focus:outline-none focus:border-[#9E2A52] transition-colors disabled:opacity-60"
          />
          {fieldErrors.subjectOrOrder && (
            <p className="text-[11px] text-[#9E2A52] mt-1">
              {fieldErrors.subjectOrOrder}
            </p>
          )}
        </div>

        <div>
          <textarea
            ref={messageInputRef}
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            placeholder="Your Message"
            aria-label="Your Message"
            disabled={submitting}
            className="w-full rounded-xl border border-[#D8CECA] bg-white px-4 py-3 text-xs sm:text-sm text-[#1E1E24] placeholder:text-[#7A706D] focus:outline-none focus:border-[#9E2A52] transition-colors resize-none disabled:opacity-60"
          />
          {fieldErrors.message && (
            <p className="text-[11px] text-[#9E2A52] mt-1">
              {fieldErrors.message}
            </p>
          )}
        </div>

        {errorMsg && (
          <p className="text-xs text-[#9E2A52] font-medium">{errorMsg}</p>
        )}

        {submittedMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-[#FDF2F6] border border-[#F5C6D6] px-4 py-2.5 text-xs text-[#7A2448] font-medium">
            <FiCheckCircle size={15} className="shrink-0" />
            <span>{submittedMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            background: 'linear-gradient(90deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="w-full rounded-full py-3 px-6 text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(163,28,84,0.25)] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
        >
          <span>{submitting ? 'Sending...' : submitLabel}</span>
          <FiArrowRight size={15} />
        </button>
      </form>
    </div>
  );
}