import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function GrowBusinessBanner() {
  return (
    <div className="bg-gradient-to-br from-[#FCE8EE] via-[#FAD4DF] to-[#E15B88]/20 p-6 rounded-2xl border border-[#F3C2D1] shadow-sm relative overflow-hidden flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-serif font-bold text-[#1A1A1A] mb-2">
          Grow Your Business with Lumière
        </h3>
        <p className="text-xs text-[#555] leading-relaxed mb-4">
          Powerful tools, beautiful designs, and everything you need to sell more.
        </p>
      </div>

      <div className="flex items-center justify-between relative z-10">
        <button className="py-2.5 px-4 bg-[#1A1A1A] hover:bg-[#333] text-white text-xs font-semibold rounded-xl shadow-md flex items-center gap-2 transition-colors">
          <span>Get Started</span>
          <ArrowRight size={14} />
        </button>
        <div className="absolute -bottom-6 -right-6 w-32 h-32 opacity-80 pointer-events-none">
          <img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200&h=200&fit=crop" alt="Promo Bag" className="w-full h-full object-contain rotate-12" />
        </div>
      </div>
    </div>
  );
}