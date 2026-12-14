'use client';

import React, { useState, useEffect } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import API from '@/services/api';

const DEFAULT_TAB = 'All New';

function extractCategoryNames(res) {
  const rawList =
    res?.categories ||
    res?.data?.categories ||
    (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
  if (!Array.isArray(rawList)) return [];

  const names = rawList
    .map((item) =>
      typeof item === 'string'
        ? item.trim()
        : String(item?.name || item?.title || item?.category || '').trim()
    )
    .filter(Boolean);

  return Array.from(new Set(names));
}

export default function NewArrivalFilters({
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
}) {
  const [serverCategories, setServerCategories] = useState([]);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        const res = await API.get('/categories', {
          params: { activeOnly: 'true' },
          withCredentials: true,
          skipAuthToast: true,
        });
        const list = extractCategoryNames(res);
        if (active && list.length > 0) {
          setServerCategories(list);
          return;
        }
      } catch {
        // Fallback to local storage categories if API is unavailable
      }

      if (active && typeof window !== 'undefined') {
        try {
          const saved = JSON.parse(
            localStorage.getItem('lumiere_store_categories') || '[]'
          );
          const localNames = Array.isArray(saved)
            ? saved
                .filter((c) => c?.isActive !== false)
                .map((c) =>
                  typeof c === 'string'
                    ? c.trim()
                    : String(c?.name || c?.title || '').trim()
                )
                .filter(Boolean)
            : [];
          setServerCategories(Array.from(new Set(localNames)));
        } catch {
          setServerCategories([]);
        }
      }
    };

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const categories = Array.from(
    new Set([
      DEFAULT_TAB,
      ...serverCategories,
      ...(selectedCategory && selectedCategory !== DEFAULT_TAB
        ? [selectedCategory]
        : []),
    ])
  ).filter(Boolean);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
      <div className="flex flex-wrap items-center gap-2.5">
        {categories.map((category) => {
          const isActive =
            String(selectedCategory || '').toLowerCase() ===
            category.toLowerCase();
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#F8ECE9] text-[#1E1E24] border border-[#8E5A6A] shadow-[0_1px_4px_rgba(122,56,86,0.08)]'
                  : 'bg-white text-[#3B3432] border border-[#E5D9D5] hover:bg-[#F7EFEA]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort products"
          className="appearance-none bg-white border border-[#E5D9D5] rounded-full pl-4 pr-9 py-1.5 text-xs sm:text-[13px] font-medium text-[#3B3432] focus:outline-none focus:border-[#8E5A6A] cursor-pointer"
        >
          <option value="newest">Sort by: Newest</option>
          <option value="popular">Sort by: Popularity</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
        <FiChevronDown
          size={14}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B625F]"
        />
      </div>
    </div>
  );
}