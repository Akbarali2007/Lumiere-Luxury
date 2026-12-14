'use client';

import React from 'react';
import StoryHero from '@/components/about/StoryHero';
import BrandStorySection from '@/components/about/BrandStorySection';
import StatsStrip from '@/components/about/StatsStrip';
import CraftsmanshipSection from '@/components/about/CraftsmanshipSection';
import FoundersSection from '@/components/about/FoundersSection';
import CustomerLoveSection from '@/components/about/CustomerLoveSection';

export default function AboutPage() {
  return (
    <main className="min-h-screen w-full bg-[#FBF6F4] text-[#1E1E24] font-sans">
      <StoryHero />
      <BrandStorySection />
      <StatsStrip />
      <CraftsmanshipSection />
      <FoundersSection />
      <CustomerLoveSection />
    </main>
  );
}