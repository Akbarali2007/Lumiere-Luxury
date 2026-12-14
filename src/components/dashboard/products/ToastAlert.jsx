import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function ToastAlert({ show, message, type }) {
  if (!show) return null;

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium transition-all ${
        type === 'success'
          ? 'bg-white border-emerald-200 text-emerald-800'
          : 'bg-white border-rose-200 text-rose-800'
      }`}
    >
      {type === 'success' ? (
        <CheckCircle2 size={18} className="text-emerald-500" />
      ) : (
        <AlertCircle size={18} className="text-[#E04F80]" />
      )}
      <span>{message}</span>
    </div>
  );
}