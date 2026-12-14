import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import API from '@/services/api';

function extractCategoriesList(res) {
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

export default function ProductFilters({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}) {
  const [categories, setCategories] = useState(['All']);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadServerCategories = async () => {
      try {
        const res = await API.get('/categories', {
          withCredentials: true,
          skipAuthToast: true,
        });
        const list = extractCategoriesList(res);
        if (active && list.length > 0) {
          setCategories(['All', ...list]);
          return;
        }
      } catch {
        // Fallback to local storage categories if endpoint is unavailable
      }

      if (active && typeof window !== 'undefined') {
        try {
          const saved = JSON.parse(
            localStorage.getItem('lumiere_store_categories') || '[]'
          );
          const localNames = Array.isArray(saved)
            ? saved
                .map((c) =>
                  typeof c === 'string'
                    ? c.trim()
                    : String(c?.name || c?.title || '').trim()
                )
                .filter(Boolean)
            : [];
          setCategories(['All', ...Array.from(new Set(localNames))]);
        } catch {
          setCategories(['All']);
        }
      }
    };

    loadServerCategories();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
        <div className="relative w-full sm:w-72">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#E04F80] transition-colors"
          />
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className={`w-full sm:w-44 px-3.5 py-2 bg-white border rounded-lg text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
              dropdownOpen
                ? 'border-slate-800 text-slate-900'
                : 'border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <span>
              {selectedCategory === 'All' ? 'Category Filter' : selectedCategory}
            </span>
            <ChevronDown
              size={16}
              className={`text-slate-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-30 max-h-60 overflow-y-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat === 'All' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}