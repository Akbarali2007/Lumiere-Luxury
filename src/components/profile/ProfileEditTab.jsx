'use client';

import React from 'react';
import { FiUser, FiMail, FiPhone } from 'react-icons/fi';

export default function ProfileEditTab({
  nameInput,
  setNameInput,
  emailInput,
  setEmailInput,
  phoneInput,
  setPhoneInput,
  savingProfile,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-4"
    >
      <h3 className="font-serif text-2xl text-[#1E1E24] font-normal">
        Edit Profile Information
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552] flex items-center gap-1.5">
            <FiUser size={13} />
            <span>Full Name</span>
          </label>
          <input
            type="text"
            required
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552] flex items-center gap-1.5">
            <FiMail size={13} />
            <span>Email Address</span>
          </label>
          <input
            type="email"
            required
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[#5E5552] flex items-center gap-1.5">
            <FiPhone size={13} />
            <span>Phone Number</span>
          </label>
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="+92 300 0000000"
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={savingProfile}
          style={{
            background: 'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
          }}
          className="rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {savingProfile ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}