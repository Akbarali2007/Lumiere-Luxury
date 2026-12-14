import React from 'react';
import Link from 'next/link';
import { FaFacebookF, FaInstagram, FaPinterestP, FaYoutube } from 'react-icons/fa6';

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-[#EBE1E5] py-6 px-8 lg:px-10 font-sans mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Side: Logo from Public Folder */}
        <div className="flex items-center gap-3">
          {/* Yahan public folder ki image ka path dein (e.g. /images/logo.png ya /logo.png) */}
          <img 
            src="/footer-logo.png" 
            alt="Lumière Logo" 
            className="w-12 h-12 object-contain" 
          />
          <div>
            <span className="font-serif font-bold text-base text-[#1A1A1A] tracking-tight">
              Lumière
            </span>
            <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-medium">
              Bags & Fashion
            </span>
          </div>
        </div>

        {/* Center: Copyright */}
        <div className="text-xs text-[#8E8E93] text-center">
          <p>© 2026 Lumière. All rights reserved.</p>
        </div>

        {/* Right Side: Navigation & Social Icons */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-xs font-medium text-[#4A4A4A]">
            <Link href="/privacy-policy" className="hover:text-[#E15B88] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#E15B88] transition-colors">
              Terms & Conditions
            </Link>
          </div>
          
          <div className="h-4 w-[1px] bg-[#EBE1E5] hidden sm:block" />

          <div className="flex items-center gap-3 text-[#4A4A4A]">
            <a href="#" className="p-1.5 hover:text-[#E15B88] transition-colors"><FaFacebookF size={14} /></a>
            <a href="#" className="p-1.5 hover:text-[#E15B88] transition-colors"><FaInstagram size={15} /></a>
            <a href="#" className="p-1.5 hover:text-[#E15B88] transition-colors"><FaPinterestP size={15} /></a>
            <a href="#" className="p-1.5 hover:text-[#E15B88] transition-colors"><FaYoutube size={15} /></a>
          </div>
        </div>

      </div>
    </footer>
  );
}