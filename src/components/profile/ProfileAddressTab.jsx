'use client';

import React from 'react';

export default function ProfileAddressTab({
  savedAddresses = [],
  onSelectSavedAddress,
  streetInput,
  setStreetInput,
  cityInput,
  setCityInput,
  stateInput,
  setStateInput,
  postalInput,
  setPostalInput,
  countryInput,
  setCountryInput,
  savingAddress,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl p-6 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-2xl text-[#1E1E24] font-normal">
          Shipping Address
        </h3>
        {savedAddresses.length > 0 && (
          <span className="text-xs text-[#6B625F]">
            {savedAddresses.length} saved in database
          </span>
        )}
      </div>

      {/* Saved Addresses from DB */}
      {savedAddresses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {savedAddresses.map((addr) => (
            <button
              key={addr.id}
              type="button"
              onClick={() => onSelectSavedAddress(addr)}
              className="text-left p-3.5 rounded-xl bg-[#FBF6F4] border border-[#EFE6E2] hover:border-[#D82B6A] transition-colors space-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E1E24]">
                  {addr.fullName || 'Saved Address'}
                </span>
                {addr.isDefault && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FCE8EE] text-[#9E2A52] text-[10px] font-semibold">
                    Default
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5E5552] line-clamp-1">
                {addr.addressLine}
              </p>
              <p className="text-[11px] text-[#7A706D]">
                {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
              </p>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[#5E5552]">
            Street Address
          </label>
          <input
            type="text"
            value={streetInput}
            onChange={(e) => setStreetInput(e.target.value)}
            placeholder="House / Street / Area"
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">City</label>
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Karachi"
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">
            State / Province
          </label>
          <input
            type="text"
            value={stateInput}
            onChange={(e) => setStateInput(e.target.value)}
            placeholder="Sindh"
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">
            Postal Code
          </label>
          <input
            type="text"
            value={postalInput}
            onChange={(e) => setPostalInput(e.target.value)}
            placeholder="75500"
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E5552]">Country</label>
          <input
            type="text"
            value={countryInput}
            onChange={(e) => setCountryInput(e.target.value)}
            className="w-full rounded-xl border border-[#DFD5D1] bg-[#FBF6F4]/50 px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={savingAddress}
          style={{
            background: 'linear-gradient(90deg, #D82B6A 0%, #9E1B4B 100%)',
          }}
          className="rounded-full px-6 py-2.5 text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
        >
          {savingAddress ? 'Saving...' : 'Save Address'}
        </button>
      </div>
    </form>
  );
}