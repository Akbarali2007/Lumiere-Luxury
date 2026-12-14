'use client';

import React from 'react';
import Link from 'next/link';
import { FiShoppingBag, FiHeart, FiArrowRight } from 'react-icons/fi';

export default function ProfileOverviewTab({ user, onEditClick }) {
  const displayCity =
    user.address?.city || user.address?.street
      ? [user.address.city, user.address.country].filter(Boolean).join(', ')
      : 'Not set yet';

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-serif text-2xl text-[#1E1E24] font-normal">
            Account Summary
          </h3>
          <button
            type="button"
            onClick={onEditClick}
            className="text-xs font-medium text-[#9E2A52] hover:underline cursor-pointer"
          >
            Edit Details
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2]">
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              Full Name
            </p>
            <p className="font-semibold text-[#1E1E24] mt-0.5">{user.name}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2]">
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              Email Address
            </p>
            <p className="font-semibold text-[#1E1E24] mt-0.5 break-all">
              {user.email || 'Not provided'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2]">
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              Phone Number
            </p>
            <p className="font-semibold text-[#1E1E24] mt-0.5">
              {user.phone || 'Not provided'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2]">
            <p className="text-[11px] uppercase tracking-wider text-[#7A706D]">
              Default Shipping City
            </p>
            <p className="font-semibold text-[#1E1E24] mt-0.5">{displayCity}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/cart"
          className="bg-white rounded-2xl p-5 border border-[#EFE6E2] hover:border-[#E5B8C7] transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FBF6F4] flex items-center justify-center text-[#D82B6A]">
              <FiShoppingBag size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1E1E24]">Shopping Bag</p>
              <p className="text-xs text-[#6B625F]">View items & checkout</p>
            </div>
          </div>
          <FiArrowRight
            size={16}
            className="text-[#7A706D] group-hover:translate-x-1 transition-transform"
          />
        </Link>

        <Link
          href="/wishlist"
          className="bg-white rounded-2xl p-5 border border-[#EFE6E2] hover:border-[#E5B8C7] transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FBF6F4] flex items-center justify-center text-[#D82B6A]">
              <FiHeart size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1E1E24]">Saved Wishlist</p>
              <p className="text-xs text-[#6B625F]">Favorites & move to bag</p>
            </div>
          </div>
          <FiArrowRight
            size={16}
            className="text-[#7A706D] group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>
    </div>
  );
}