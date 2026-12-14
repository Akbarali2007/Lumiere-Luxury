'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function ProfileSecurityTab({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  savingPassword,
  onSubmit,
}) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-4"
    >
      <h3 className="font-serif text-2xl text-[#1E1E24] font-normal">
        Change Password
      </h3>

      <div className="space-y-3.5 max-w-md">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7A6F6B] hover:text-[#1E1E24] cursor-pointer"
            >
              {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7A6F6B] hover:text-[#1E1E24] cursor-pointer"
            >
              {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">
            Confirm New Password
          </label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm ? 'Hide confirm password' : 'Show confirm password'
              }
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7A6F6B] hover:text-[#1E1E24] cursor-pointer"
            >
              {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={savingPassword}
          style={{
            background: 'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
          }}
          className="rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {savingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </form>
  );
}