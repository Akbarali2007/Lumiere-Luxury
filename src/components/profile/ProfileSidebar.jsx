'use client';

import React from 'react';
import {
  FiUser,
  FiEdit3,
  FiPackage,
  FiMapPin,
  FiLock,
  FiLogOut,
} from 'react-icons/fi';

const TABS = [
  { id: 'overview', label: 'Overview', icon: FiUser },
  { id: 'profile', label: 'Edit Profile', icon: FiEdit3 },
  { id: 'orders', label: 'Orders', icon: FiPackage },
  { id: 'address', label: 'Address', icon: FiMapPin },
  { id: 'security', label: 'Security', icon: FiLock },
];

export default function ProfileSidebar({
  user,
  activeTab,
  onSelectTab,
  loggingOut,
  onLogout,
}) {
  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <aside className="lg:col-span-4 bg-white rounded-2xl p-5 border border-[#EFE6E2] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-5">
      <div className="flex items-center gap-3.5 pb-4 border-b border-[#F2EAE7]">
        <div
          style={{
            background: 'linear-gradient(135deg, #E31C64 0%, #8E1B4A 100%)',
          }}
          className="w-14 h-14 rounded-full text-white font-serif text-lg flex items-center justify-center shrink-0"
        >
          {initials || <FiUser size={20} />}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#1E1E24] truncate">
            {user.name}
          </h2>
          {user.email && (
            <p className="text-xs text-[#6B625F] truncate">{user.email}</p>
          )}
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FCE8EE] text-[#C83E6B] text-[10.5px] font-medium capitalize">
            {user.role}
          </span>
        </div>
      </div>

      <nav className="space-y-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FCE8EE] text-[#9E2A52] font-semibold'
                  : 'text-[#5E5552] hover:bg-[#FBF6F4] hover:text-[#1E1E24]'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-[#F2EAE7]">
        <button
          type="button"
          disabled={loggingOut}
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#E5DBD7] hover:border-[#D82B6A] text-xs font-medium text-[#9E2A52] transition-colors cursor-pointer disabled:opacity-50"
        >
          <FiLogOut size={14} />
          <span>{loggingOut ? 'Logging out...' : 'Sign Out'}</span>
        </button>
      </div>
    </aside>
  );
}