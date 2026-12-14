'use client';

import React, { useState, useEffect } from 'react';
import { FiSearch, FiChevronDown, FiRotateCcw } from 'react-icons/fi';
import API from '@/services/api';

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

export default function FilterSidebar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  maxPrice,
  onChangeMaxPrice,
  priceLimit = 10000,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}) {
  const [categories, setCategories] = useState([]);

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
          setCategories(list);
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
          setCategories(Array.from(new Set(localNames)));
        } catch {
          setCategories([]);
        }
      }
    };

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const categoryOptions = Array.from(
    new Set([
      ...categories,
      ...(selectedCategory && selectedCategory !== 'All'
        ? [selectedCategory]
        : []),
    ])
  ).filter(Boolean);

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#EFE7E4] shadow-[0_4px_20px_rgba(30,27,46,0.03)] space-y-6">
      {/* Header + Reset */}
      <div className="flex items-center justify-between border-b border-[#EFE7E4] pb-8">
        <h3 className="text-sm font-bold text-[#1E1E24]">Filters</h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            title="Reset Filters"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#A33658] bg-[#FDF2F6] hover:bg-[#FCE7F3] border border-[#F5C6D6] transition-colors cursor-pointer"
          >
            <FiRotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-2">
          Search
        </label>
        <div className="relative w-full">
          <FiSearch
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-3.5 py-2 rounded-full bg-[#FBF6F4] border border-[#EAE2DF] text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#C97C94] transition-colors"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-2">Categories</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#A33658] text-white'
                : 'bg-[#FBF6F4] text-slate-700 hover:bg-[#FCE7F3] border border-[#EAE2DF]'
            }`}
          >
            All
          </button>

          {categoryOptions.map((cat) => {
            const active =
              selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(active ? 'All' : cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#A33658] text-white'
                    : 'bg-[#FBF6F4] text-slate-700 hover:bg-[#FCE7F3] border border-[#EAE2DF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
          <span>Price Range</span>
          <span className="text-[#A33658]">Max: ${maxPrice}</span>
        </div>
        <div className="bg-[#FBF6F4] border border-[#EAE2DF] rounded-xl px-3.5 py-2.5">
          <input
            type="range"
            min={0}
            max={priceLimit}
            step={10}
            value={maxPrice}
            onChange={(e) => onChangeMaxPrice(Number(e.target.value))}
            className="w-full accent-[#A33658] h-1.5 bg-[#E8D8DE] rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Sort Dropdown */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-2">
          Sort By
        </label>
        <div className="relative w-full">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full appearance-none bg-[#FBF6F4] border border-[#EAE2DF] rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#C97C94] cursor-pointer"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
          <FiChevronDown
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>
      </div>
    </div>
  );
}