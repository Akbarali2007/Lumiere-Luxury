import React from 'react';
import { Store, Globe, Mail } from 'lucide-react';

export default function StoreSettingsForm({ formData, onChange }) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#E15B88]">
                    <Store size={20} />
                </div>
                <div>
                    <h2 className="font-serif text-base font-bold text-slate-900">Store Information</h2>
                    <p className="text-xs text-slate-500">General details about Lumière boutique</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Store Name</label>
                    <input
                        type="text"
                        name="storeName"
                        value={formData.storeName}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88]"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Support Email</label>
                    <div className="relative">
                        <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="email"
                            name="supportEmail"
                            value={formData.supportEmail}
                            onChange={onChange}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88]"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Default Currency</label>
                    <div className="relative">
                        <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <select
                            name="currency"
                            value={formData.currency}
                            onChange={onChange}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88]"
                        >
                            <option value="USD ($)">USD ($)</option>
                            <option value="EUR (€)">EUR (€)</option>
                            <option value="GBP (£)">GBP (£)</option>
                            <option value="PKR (₨)">PKR (₨)</option>
                        </select>
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Store Description</label>
                    <textarea
                        rows={3}
                        name="storeDescription"
                        value={formData.storeDescription}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88] resize-none"
                    />
                </div>
            </div>
        </div>
    );
}