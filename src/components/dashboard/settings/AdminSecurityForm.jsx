import React from 'react';
import { User } from 'lucide-react';

export default function AdminSecurityForm({ formData, onChange }) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#E15B88]">
                    <User size={20} />
                </div>
                <div>
                    <h2 className="font-serif text-base font-bold text-slate-900">Admin Account & Security</h2>
                    <p className="text-xs text-slate-500">Manage your login credentials and profile</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Admin Name</label>
                    <input
                        type="text"
                        name="adminName"
                        value={formData.adminName}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88]"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Admin Email</label>
                    <input
                        type="email"
                        name="adminEmail"
                        value={formData.adminEmail}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-[#E15B88]"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Current Password</label>
                    <input
                        type="password"
                        name="currentPassword"
                        placeholder="••••••••"
                        value={formData.currentPassword}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E15B88]"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">New Password</label>
                    <input
                        type="password"
                        name="newPassword"
                        placeholder="••••••••"
                        value={formData.newPassword}
                        onChange={onChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E15B88]"
                    />
                </div>
            </div>
        </div>
    );
}