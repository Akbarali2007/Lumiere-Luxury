'use client';

import React, { useState, useEffect } from 'react';
import {
  FiPhoneCall,
  FiMail,
  FiMapPin,
  FiClock,
  FiMessageSquare,
} from 'react-icons/fi';

const FALLBACK_BOUTIQUE_IMAGE = '/cream-bage.webp';

const ICON_MAP = {
  phone: FiPhoneCall,
  email: FiMail,
  location: FiMapPin,
  hours: FiClock,
};

export default function ContactInfoPanel({
  contactData,
  loading,
  onOpenLiveChat,
}) {
  const boutiqueImg =
    contactData?.boutique?.image || FALLBACK_BOUTIQUE_IMAGE;
  const [imgSrc, setImgSrc] = useState(boutiqueImg);

  useEffect(() => {
    setImgSrc(boutiqueImg);
  }, [boutiqueImg]);

  if (loading) {
    return (
      <div className="lg:col-span-6 space-y-6 animate-pulse">
        <div className="h-9 w-44 bg-[#EFE2DC] rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="h-12 bg-[#EFE2DC] rounded-xl" />
          ))}
        </div>
        <div className="h-44 bg-[#EFE2DC] rounded-2xl" />
        <div className="h-6 w-56 bg-[#EFE2DC] rounded-lg" />
      </div>
    );
  }

  const heading = contactData?.heading || 'Contact Us';
  const details = Array.isArray(contactData?.details) ? contactData.details : [];
  const boutique = contactData?.boutique || {};
  const mapInfo = contactData?.map || {};
  const liveChat = contactData?.liveChat || {};

  return (
    <div className="lg:col-span-6 space-y-6">
      <h1 className="font-serif text-3xl sm:text-[34px] text-[#1E1E24] font-normal">
        {heading}
      </h1>

      {/* 2x2 Dynamic Contact Details Grid */}
      {details.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          {details.map((item, idx) => {
            const IconComponent = ICON_MAP[item.type] || FiMapPin;
            const lines = Array.isArray(item.lines)
              ? item.lines
              : item.value
                ? [item.value]
                : [];

            return (
              <div key={item.id || item.label || idx} className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#F6ECE8] text-[#1E1E24] flex items-center justify-center shrink-0 mt-0.5">
                  <IconComponent size={15} />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#1E1E24]">{item.label}</p>
                  {item.href && lines[0] ? (
                    <a
                      href={item.href}
                      className="text-xs text-[#4E4644] hover:text-[#A33658] transition-colors"
                    >
                      {lines[0]}
                    </a>
                  ) : (
                    lines.map((line, lineIdx) => (
                      <p
                        key={lineIdx}
                        className="text-xs leading-relaxed text-[#4E4644]"
                      >
                        {line}
                      </p>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Split Brand Visual + Location Map Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 rounded-2xl overflow-hidden border border-[#EAE0DC] bg-white shadow-[0_4px_16px_rgba(30,27,46,0.03)] h-44 sm:h-40">
        <div className="relative h-full w-full bg-[#C99A9E] overflow-hidden">
          <img
            src={imgSrc}
            alt={boutique.alt || boutique.brandName || 'Boutique preview'}
            onError={() => setImgSrc(FALLBACK_BOUTIQUE_IMAGE)}
            className="w-full h-full object-cover"
          />
          {(boutique.brandName || boutique.tagline) && (
            <div className="absolute inset-0 bg-[#5A2D39]/45 flex flex-col items-center justify-center px-3 text-center text-white">
              {boutique.brandName && (
                <span className="font-serif text-xl sm:text-2xl tracking-wide leading-tight">
                  {boutique.brandName}
                </span>
              )}
              {boutique.tagline && (
                <span className="text-[9px] tracking-[0.2em] uppercase text-white/90 mt-0.5">
                  {boutique.tagline}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="relative h-full w-full bg-[#EFECE6] overflow-hidden flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                'linear-gradient(to right, #FFFFFF 2px, transparent 2px), linear-gradient(to bottom, #FFFFFF 2px, transparent 2px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="w-8 h-8 rounded-full bg-[#7A2448] text-white flex items-center justify-center shadow-md">
              <FiMapPin size={15} />
            </span>
            {mapInfo.label && (
              <span className="mt-1.5 px-2.5 py-0.5 rounded-md bg-white/95 text-[11px] font-medium text-[#2A2524] shadow-sm border border-[#E5DDD9]">
                {mapInfo.label}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Chat With Us Live Row */}
      {liveChat.label && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onOpenLiveChat}
            className="inline-flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <span className="w-6 h-6 rounded-md bg-[#1E1E24] text-white flex items-center justify-center shrink-0">
              <FiMessageSquare size={12} />
            </span>
            <span className="text-xs sm:text-[13px] font-bold text-[#1E1E24] group-hover:text-[#9E2A52] transition-colors">
              {liveChat.label}
            </span>
            {liveChat.availability && (
              <span className="text-xs text-[#6B625F]">
                {liveChat.availability}
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}