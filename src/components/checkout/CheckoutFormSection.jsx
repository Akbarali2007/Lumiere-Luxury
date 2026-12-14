'use client';

import React from 'react';
import { FiCreditCard, FiTruck } from 'react-icons/fi';

export default function CheckoutFormSection({
  addresses,
  selectedAddressId,
  onSelectSavedAddress,
  shippingForm,
  onChangeShippingForm,
  shippingMethod,
  onChangeShippingMethod,
  paymentMethod,
  onChangePaymentMethod,
  cardDetails,
  onChangeCardDetails,
}) {
  return (
    <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-[#EAE1E1] shadow-[0_6px_24px_rgba(30,27,46,0.04)] space-y-7">
      {/* STEP 1: SHIPPING ADDRESS */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-[17px] font-bold text-[#1E1E24]">
            Step 1: Shipping Address
          </h2>

          {addresses.length > 0 && (
            <select
              value={selectedAddressId}
              onChange={(e) => onSelectSavedAddress(e.target.value)}
              className="rounded-lg border border-[#DCD4D4] bg-[#FBF9F9] px-3 py-1.5 text-xs text-[#1E1E24] focus:outline-none focus:border-[#E84374]"
            >
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.fullName || 'Saved'} — {addr.addressLine}, {addr.city}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <input
            type="email"
            required
            placeholder="Email Address"
            value={shippingForm.email}
            onChange={(e) =>
              onChangeShippingForm({ ...shippingForm, email: e.target.value })
            }
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />
        </div>

        <div>
          <input
            type="text"
            required
            placeholder="Address Line 1"
            value={shippingForm.addressLine1}
            onChange={(e) => {
              onSelectSavedAddress('');
              onChangeShippingForm({
                ...shippingForm,
                addressLine1: e.target.value,
              });
            }}
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Address Line 2 (Optional)"
            value={shippingForm.addressLine2}
            onChange={(e) =>
              onChangeShippingForm({
                ...shippingForm,
                addressLine2: e.target.value,
              })
            }
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="City"
            value={shippingForm.city}
            onChange={(e) => {
              onSelectSavedAddress('');
              onChangeShippingForm({ ...shippingForm, city: e.target.value });
            }}
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />

          <input
            type="text"
            placeholder="Full Name"
            value={shippingForm.fullName}
            onChange={(e) =>
              onChangeShippingForm({ ...shippingForm, fullName: e.target.value })
            }
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />

          <input
            type="text"
            placeholder="State"
            value={shippingForm.state}
            onChange={(e) => {
              onSelectSavedAddress('');
              onChangeShippingForm({ ...shippingForm, state: e.target.value });
            }}
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />

          <input
            type="text"
            placeholder="Postal Code"
            value={shippingForm.postalCode}
            onChange={(e) => {
              onSelectSavedAddress('');
              onChangeShippingForm({
                ...shippingForm,
                postalCode: e.target.value,
              });
            }}
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />
        </div>

        <div className="sm:w-1/2">
          <input
            type="tel"
            placeholder="Phone Number"
            value={shippingForm.phone}
            onChange={(e) => {
              onSelectSavedAddress('');
              onChangeShippingForm({ ...shippingForm, phone: e.target.value });
            }}
            className="w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
          />
        </div>
      </div>

      {/* STEP 2: SHIPPING METHOD */}
      <div className="space-y-3 pt-1">
        <h2 className="text-base sm:text-[17px] font-bold text-[#1E1E24]">
          Step 2: Shipping Method
        </h2>

        <div className="space-y-2.5">
          <label
            onClick={() => onChangeShippingMethod('standard')}
            className="flex items-center gap-3 cursor-pointer w-fit"
          >
            <input
              type="radio"
              name="shippingMethod"
              checked={shippingMethod === 'standard'}
              onChange={() => onChangeShippingMethod('standard')}
              className="w-4 h-4 accent-[#E84374] cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-[#2A2625]">
              Standard Shipping (Free)
            </span>
          </label>

          <label
            onClick={() => onChangeShippingMethod('express')}
            className="flex items-center gap-3 cursor-pointer w-fit"
          >
            <input
              type="radio"
              name="shippingMethod"
              checked={shippingMethod === 'express'}
              onChange={() => onChangeShippingMethod('express')}
              className="w-4 h-4 accent-[#E84374] cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-[#2A2625]">
              Express Shipping ($15.00)
            </span>
          </label>
        </div>
      </div>

      {/* STEP 3: PAYMENT METHOD */}
      <div className="space-y-3 pt-1">
        <h2 className="text-base sm:text-[17px] font-bold text-[#1E1E24]">
          Step 3: Payment Method
        </h2>

        {/* Cash on Delivery (COD) */}
        <div
          onClick={() => onChangePaymentMethod('COD')}
          className={`rounded-xl border px-4 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
            paymentMethod === 'COD'
              ? 'border-[#E84374] bg-[#FFF8FA]'
              : 'border-[#E5DEDE] bg-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="paymentMethod"
              checked={paymentMethod === 'COD'}
              onChange={() => onChangePaymentMethod('COD')}
              className="w-4 h-4 accent-[#E84374] cursor-pointer"
            />
            <FiTruck size={17} className="text-[#1E1E24]" />
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#1E1E24]">
                Cash on Delivery (COD)
              </p>
              <p className="text-[11px] text-[#6B625F]">
                Pay with cash when your order arrives at your doorstep
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F5ECEC] text-[#9E2A52] text-[10px] font-semibold shrink-0">
            COD
          </span>
        </div>

        {/* Credit/Debit Card */}
        <div
          onClick={() => onChangePaymentMethod('card')}
          className={`rounded-xl border p-4 transition-colors cursor-pointer ${
            paymentMethod === 'card'
              ? 'border-[#E84374] bg-[#FFF8FA]'
              : 'border-[#E5DEDE] bg-white'
          }`}
        >
          <div className="flex items-center gap-2.5 mb-3">
            <input
              type="radio"
              name="paymentMethod"
              checked={paymentMethod === 'card'}
              onChange={() => onChangePaymentMethod('card')}
              className="w-4 h-4 accent-[#E84374] cursor-pointer"
            />
            <FiCreditCard size={17} className="text-[#1E1E24]" />
            <span className="text-xs sm:text-sm font-semibold text-[#1E1E24]">
              Credit/Debit Card
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="Card Number"
              value={cardDetails.cardNumber}
              onChange={(e) =>
                onChangeCardDetails({
                  ...cardDetails,
                  cardNumber: e.target.value,
                })
              }
              className="sm:col-span-6 w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
            />
            <input
              type="text"
              placeholder="Expiry"
              value={cardDetails.expiry}
              onChange={(e) =>
                onChangeCardDetails({ ...cardDetails, expiry: e.target.value })
              }
              className="sm:col-span-3 w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
            />
            <input
              type="text"
              placeholder="CVV"
              value={cardDetails.cvv}
              onChange={(e) =>
                onChangeCardDetails({ ...cardDetails, cvv: e.target.value })
              }
              className="sm:col-span-3 w-full rounded-lg border border-[#DCD4D4] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#1E1E24] placeholder-[#8E8684] focus:outline-none focus:border-[#E84374]"
            />
          </div>
        </div>

        {/* PayPal */}
        <div
          onClick={() => onChangePaymentMethod('paypal')}
          className={`rounded-xl border px-4 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
            paymentMethod === 'paypal'
              ? 'border-[#E84374] bg-[#FFF8FA]'
              : 'border-[#E5DEDE] bg-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <input
              type="radio"
              name="paymentMethod"
              checked={paymentMethod === 'paypal'}
              onChange={() => onChangePaymentMethod('paypal')}
              className="w-4 h-4 accent-[#E84374] cursor-pointer"
            />
            <span className="font-bold italic text-[#003087] text-sm">
              PayPal
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[#1E1E24]">
              PayPal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#1A1F71] text-white text-[10px] font-bold tracking-wider">
              VISA
            </span>
            <span className="inline-flex items-center">
              <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
            </span>
            <span className="px-2 py-0.5 rounded bg-[#006FCF] text-white text-[10px] font-bold">
              AMEX
            </span>
            <span className="font-bold italic text-[#003087] text-xs">P</span>
          </div>
        </div>
      </div>
    </div>
  );
}