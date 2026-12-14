'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import Hero from '@/components/home/Hero';
import ShopByCategory from '@/components/home/Shopbycategory';
import StyleBannerSection from '@/components/home/StyleBanner';
import NewsletterSection from '@/components/home/NewsletterSection';


export default function HomePage() {
  // Mock Featured Products
  const featuredProducts = [
    {
      id: 1,
      name: 'Elegance Quilted Handbag',
      price: '$145.00',
      category: 'Luxury Bags',
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      name: 'Classic Leather Tote',
      price: '$180.00',
      category: 'Everyday Chic',
      image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      name: 'Velvet Evening Clutch',
      price: '$95.00',
      category: 'Party Wear',
      image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 4,
      name: 'Minimalist Crossbody',
      price: '$120.00',
      category: 'Bags & Fashion',
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="bg-[#FFFDFD] text-[#1A1A1A]">

      <Hero/>

      <ShopByCategory/>

      <StyleBannerSection/>


    </div>
  );
}