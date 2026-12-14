'use client';

import React from 'react';

const FOUNDERS = [
  {
    name: 'Clara Vance',
    role: 'Creative Director',
    image: 'https://yt3.googleusercontent.com/8WbGvn0odxwid3JyEsTBlMHLxpr5K2Plf7gVF5HGUtOBmZUAxze_e_UVQULoGWkToM-O2LWD=s900-c-k-c0x00ffffff-no-rj',
  },
  {
    name: 'Elena Rossi',
    role: 'Head of Design',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPGP2ShGAbs3CifE8dup3zxhAxagtAObnFQnqGxUNJx5qEi8FM2Ht2xTM&s=10',
  },
  {
    name: 'Elena Rossi',
    role: 'Head of Design',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSt39IyUBjCB5E2lrAOWoiPfTFvQ6vv2nuiNMTXSxW2REnRdz8WtR1J1ee7&s=10',
  },
  {
    name: 'Sophia Laurent',
    role: 'Sustainability Lead',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOJ4pfSvkpnBnLw1CdLhAFSi912feJZe-YX_8J0czqdBCRPBQZJ2FrutY&s=10',
  },
];

export default function FoundersSection() {
  return (
    <section className="bg-[#F6ECE8] border-y border-[#EFE2DC] py-12 lg:py-14">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-3 space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-[28px] leading-snug text-[#1E1E24] font-normal">
              Meet Our Creative Founders
            </h2>
            <p className="text-xs text-[#6B625F]">Meet Our Creative Founders</p>
          </div>

          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {FOUNDERS.map((founder, idx) => (
              <div
                key={`${founder.name}-${idx}`}
                className="bg-white border border-[#EAE0DC] rounded-xl overflow-hidden shadow-[0_4px_14px_rgba(30,27,46,0.03)]"
              >
                <div className="aspect-[4/4.6] w-full bg-[#EFE5E1] overflow-hidden">
                  <img
                    src={founder.image}
                    alt={founder.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-3 text-center">
                  <h3 className="text-xs sm:text-[13px] font-bold text-[#1E1E24]">
                    {founder.name}
                  </h3>
                  <p className="text-[11px] text-[#6B625F] mt-0.5">
                    {founder.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}