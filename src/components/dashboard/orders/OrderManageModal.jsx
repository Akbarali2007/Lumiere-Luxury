'use client';

import React from 'react';
import { X, Loader2, MapPin, CreditCard } from 'lucide-react';
import {
  STATUS_OPTIONS,
  getOrderIdDisplay,
  getCustomerInfo,
  formatAddressText,
  formatDate,
  formatAmount,
  toSafeString,
} from './ordersHelpers';

export default function OrderManageModal({
  order,
  modalStatus,
  onModalStatusChange,
  trackingNumber,
  onTrackingChange,
  adminNote,
  onNoteChange,
  updatingId,
  onClose,
  onSaveStatus,
}) {
  if (!order) return null;

  const orderId = toSafeString(order?._id || order?.id || '');
  const isUpdating = updatingId === orderId;
  const customer = getCustomerInfo(order);
  const addrObj =
    typeof order?.address === 'object' && order?.address !== null
      ? order.address
      : typeof order?.shippingAddress === 'object' &&
        order?.shippingAddress !== null
      ? order.shippingAddress
      : {};

  return (
    <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#F0E2E7] max-w-lg w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#F4EAEE] pb-3.5">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#1E1E24]">
              {getOrderIdDisplay(order)}
            </h3>
            <p className="text-xs text-[#6E666A] mt-0.5">
              Placed on {formatDate(order?.createdAt || order?.date)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E666A] hover:bg-[#F8EFF2] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Customer & Shipping Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FFF9FB] p-3.5 rounded-xl border border-[#F4E6EC]">
          <div className="space-y-1">
            <p className="font-semibold text-[#2A2527]">Customer</p>
            <p className="text-[#554E52]">{customer.name}</p>
            {customer.email && (
              <p className="text-[#787074]">{customer.email}</p>
            )}
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-[#2A2527] inline-flex items-center gap-1">
              <MapPin size={12} /> Shipping Address
            </p>
            <p className="text-[#554E52]">{formatAddressText(order)}</p>
            <p className="text-[#787074]">
              {[
                toSafeString(addrObj?.phone || ''),
                toSafeString(addrObj?.pincode || ''),
              ]
                .filter(Boolean)
                .join(' • ')}
            </p>
          </div>
        </div>

        {/* Order Items */}
        {Array.isArray(order?.items) && order.items.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#2A2527]">Items</p>
            <div className="divide-y divide-[#F5ECF0] border border-[#F2E5EA] rounded-xl px-3">
              {order.items.map((item, idx) => (
                <div
                  key={toSafeString(item?._id, String(idx))}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-medium text-[#1E1E24]">
                      {toSafeString(
                        item?.title ||
                          item?.name ||
                          item?.product?.title ||
                          item?.product?.name,
                        'Product Item'
                      )}
                    </p>
                    <p className="text-[#787074]">
                      Qty: {Number(item?.quantity ?? 1)}
                      {item?.selectedColor
                        ? ` • ${toSafeString(item.selectedColor)}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-semibold text-[#1E1E24]">
                    {formatAmount(
                      Number(item?.price ?? 0) * Number(item?.quantity ?? 1)
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Admin Status & Tracking Controls */}
        <div className="space-y-3.5 pt-1">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Order Status (Admin Control)
            </label>
            <select
              value={modalStatus}
              onChange={(e) => onModalStatusChange(e.target.value)}
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Tracking Number (Optional)
            </label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => onTrackingChange(e.target.value)}
              placeholder="e.g. TRK-984321"
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Admin Note (Optional)
            </label>
            <input
              type="text"
              value={adminNote}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="Order confirmation or cancellation reason..."
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F4EAEE]">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1E24]">
            <CreditCard size={14} className="text-[#D82B6A]" />
            <span>
              Total:{' '}
              {formatAmount(
                order?.totalAmount ?? order?.totalPrice ?? order?.amount ?? 0
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() =>
                onSaveStatus(orderId, 'Cancelled', {
                  trackingNumber,
                  adminNote,
                })
              }
              className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer disabled:opacity-50"
            >
              Cancel Order
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() =>
                onSaveStatus(orderId, modalStatus, {
                  trackingNumber,
                  adminNote,
                })
              }
              style={{
                background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
              }}
              className="px-4 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isUpdating && <Loader2 size={14} className="animate-spin" />}
              <span>Save Order Status</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}