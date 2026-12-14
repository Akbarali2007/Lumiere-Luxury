'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Layers,
  CheckCircle2,
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  Loader2,
  X,
  Users,
} from 'lucide-react';
import API from '@/services/api';
import {
  toSafeString,
  slugifyCategory,
  extractArray,
  formatDate,
  normalizeCategory,
} from '@/components/dashboard/category/categoryHelpers';
import CategoryFormModal from '@/components/dashboard/category/CategoryFormModal';

const STORAGE_KEY = 'lumiere_store_categories';
const INITIAL_FORM = {
  name: '',
  audience: 'All',
  description: '',
  image: '',
  imageFile: null,
  isActive: true,
};

export default function CategoryDashboardClient() {
  const [rawCategories, setRawCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasBackendEndpoint, setHasBackendEndpoint] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const persistLocalCategories = (list) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  };

  const loadCategoriesAndProducts = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const productsRes = await API.get('/products', {
        withCredentials: true,
        skipAuthToast: true,
      }).catch(() => null);
      const productsList = extractArray(productsRes, ['products', 'items']);
      setProducts(productsList);

      let apiLoaded = false;
      try {
        const catRes = await API.get('/categories', {
          withCredentials: true,
          skipAuthToast: true,
        });
        const list = extractArray(catRes, ['categories', 'items']);
        setRawCategories(list);
        setHasBackendEndpoint(true);
        apiLoaded = true;
      } catch {
        setHasBackendEndpoint(false);
      }

      if (!apiLoaded) {
        const saved =
          typeof window !== 'undefined'
            ? JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
            : [];
        if (Array.isArray(saved) && saved.length > 0) {
          setRawCategories(saved);
        } else {
          const seen = new Map();
          for (const p of productsList) {
            const cName =
              typeof p?.category === 'object' && p?.category !== null
                ? toSafeString(p.category.name || p.category.title || '')
                : toSafeString(p?.category || '');
            const clean = cName.trim();
            if (clean && !seen.has(clean.toLowerCase())) {
              seen.set(clean.toLowerCase(), {
                _id: `cat_${slugifyCategory(clean)}`,
                name: clean,
                slug: slugifyCategory(clean),
                audience: 'All',
                isActive: true,
                createdAt: p?.createdAt || new Date().toISOString(),
              });
            }
          }
          const derivedList = Array.from(seen.values());
          setRawCategories(derivedList);
          persistLocalCategories(derivedList);
        }
      }
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Categories load karne mein masla aaya.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategoriesAndProducts();
  }, [loadCategoriesAndProducts]);

  const categories = useMemo(
    () => rawCategories.map((c) => normalizeCategory(c, products)),
    [rawCategories, products]
  );

  const stats = useMemo(() => {
    const activeCount = categories.filter((c) => c.isActive).length;
    const assignedProducts = categories.reduce(
      (sum, c) => sum + c.productCount,
      0
    );
    const segmentsCount = new Set(
      categories.map((c) => c.audience).filter(Boolean)
    ).size;

    return {
      total: categories.length,
      active: activeCount,
      assignedProducts,
      segments: segmentsCount,
    };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((cat) => {
      if (audienceFilter !== 'All' && cat.audience !== audienceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        cat.audience.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
      );
    });
  }, [categories, searchQuery, audienceFilter]);

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      audience: cat.audience || 'All',
      description: cat.description || '',
      image: cat.image || '',
      imageFile: null,
      isActive: cat.isActive,
    });
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (file) => {
    setFormData((prev) => ({ ...prev, imageFile: file }));
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = formData.name.trim();
    if (!cleanName) {
      setErrorMsg('Category ka naam darj karein.');
      return;
    }

    const duplicate = categories.some(
      (c) =>
        c.name.toLowerCase() === cleanName.toLowerCase() &&
        (!editingCategory || c.id !== editingCategory.id)
    );
    if (duplicate) {
      setErrorMsg(`"${cleanName}" category pehle se maujood hai.`);
      return;
    }

    const slug = slugifyCategory(cleanName);
    const audience = formData.audience || 'All';
    const description = formData.description.trim();
    const isActive = Boolean(formData.isActive);
    const hasFile = formData.imageFile instanceof File;

    setSubmitting(true);
    setErrorMsg('');
    setNoticeMsg('');

    try {
      if (hasBackendEndpoint) {
        const multipartData = new FormData();
        multipartData.append('name', cleanName);
        multipartData.append('slug', slug);
        multipartData.append('audience', audience);
        multipartData.append('description', description);
        multipartData.append('isActive', String(isActive));

        if (hasFile) {
          multipartData.append('image', formData.imageFile);
        } else {
          multipartData.append('image', formData.image.trim());
        }

        const requestConfig = {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' },
        };

        if (editingCategory) {
          const res = await API.put(
            `/categories/${editingCategory.id}`,
            multipartData,
            requestConfig
          );
          const updated =
            res?.category || res?.data?.category || res?.data || {};
          setRawCategories((prev) =>
            prev.map((item) =>
              toSafeString(item?._id || item?.id || slugifyCategory(item?.name)) ===
              editingCategory.id
                ? { ...item, ...updated }
                : item
            )
          );
          setNoticeMsg(`"${cleanName}" category update ho gayi hai.`);
        } else {
          const res = await API.post(
            '/categories',
            multipartData,
            requestConfig
          );
          const created =
            res?.category || res?.data?.category || res?.data || {};
          setRawCategories((prev) => [created, ...prev]);
          setNoticeMsg(`"${cleanName}" category add ho gayi hai.`);
        }
      } else {
        const previewImage = hasFile
          ? URL.createObjectURL(formData.imageFile)
          : formData.image.trim();

        const localPayload = {
          name: cleanName,
          slug,
          audience,
          description,
          image: previewImage,
          isActive,
        };

        if (editingCategory) {
          const nextList = rawCategories.map((item) =>
            toSafeString(item?._id || item?.id || slugifyCategory(item?.name)) ===
            editingCategory.id
              ? { ...item, ...localPayload }
              : item
          );
          setRawCategories(nextList);
          persistLocalCategories(nextList);
          setNoticeMsg(`"${cleanName}" category update ho gayi hai.`);
        } else {
          const localRecord = {
            _id: `cat_${Date.now()}`,
            ...localPayload,
            createdAt: new Date().toISOString(),
          };
          const nextList = [localRecord, ...rawCategories];
          setRawCategories(nextList);
          persistLocalCategories(nextList);
          setNoticeMsg(`"${cleanName}" category add ho gayi hai.`);
        }
      }

      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData(INITIAL_FORM);
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Category save nahi ho saki.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (cat) => {
    setBusyId(cat.id);
    setErrorMsg('');
    const nextActive = !cat.isActive;

    try {
      if (hasBackendEndpoint) {
        await API.put(
          `/categories/${cat.id}`,
          { isActive: nextActive },
          { withCredentials: true }
        );
      }

      const nextList = rawCategories.map((item) =>
        toSafeString(item?._id || item?.id || slugifyCategory(item?.name)) ===
        cat.id
          ? { ...item, isActive: nextActive }
          : item
      );
      setRawCategories(nextList);
      if (!hasBackendEndpoint) persistLocalCategories(nextList);

      setNoticeMsg(
        `"${cat.name}" ${nextActive ? 'active' : 'hidden'} kar di gayi hai.`
      );
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Category status update nahi ho saka.'
        )
      );
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Kya aap "${cat.name}" category delete karna chahte hain?`)
    ) {
      return;
    }

    setBusyId(cat.id);
    setErrorMsg('');

    try {
      if (hasBackendEndpoint) {
        await API.delete(`/categories/${cat.id}`, { withCredentials: true });
      }

      const nextList = rawCategories.filter(
        (item) =>
          toSafeString(item?._id || item?.id || slugifyCategory(item?.name)) !==
          cat.id
      );
      setRawCategories(nextList);
      if (!hasBackendEndpoint) persistLocalCategories(nextList);

      setNoticeMsg(`"${cat.name}" category delete kar di gayi hai.`);
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Category delete nahi ho saki.'
        )
      );
    } finally {
      setBusyId('');
    }
  };

  const kpiCards = [
    {
      label: 'Total Categories',
      value: stats.total.toLocaleString(),
      sub: 'All store collections',
      icon: Layers,
      iconBg: 'bg-[#FFF0F5] text-[#D82B6A]',
    },
    {
      label: 'Active Categories',
      value: stats.active.toLocaleString(),
      sub: 'Visible on storefront',
      icon: CheckCircle2,
      iconBg: 'bg-[#ECFDF5] text-[#059669]',
    },
    {
      label: 'Linked Products',
      value: stats.assignedProducts.toLocaleString(),
      sub: 'Matched catalog items',
      icon: Package,
      iconBg: 'bg-[#EEF6FF] text-[#2563EB]',
    },
    {
      label: 'Audience Segments',
      value: stats.segments.toLocaleString(),
      sub: 'Women, Men, Kids & All',
      icon: Users,
      iconBg: 'bg-[#FFF5EB] text-[#D97706]',
    },
  ];

  return (
    <div
      data-segment="dashboard-category"
      className="min-h-screen bg-[#FDF6F8] text-[#1E1E24] p-4 sm:p-2 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
        {kpiCards.map((card) => {
          const IconComp = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <IconComp size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#6C6568] truncate">
                  {card.label}
                </p>
                <p className="text-xl font-bold text-[#1E1E24] leading-tight mt-0.5">
                  {loading ? '—' : card.value}
                </p>
                <p className="text-[11px] text-[#8D8488] truncate mt-0.5">
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}

        <div className="bg-white rounded-2xl p-4 border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] flex flex-col justify-center items-center text-center gap-2">
          <p className="text-xs font-medium text-[#6C6568]">Manage Catalog</p>
          <button
            type="button"
            onClick={openAddModal}
            style={{
              background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center justify-between">
          <span>{toSafeString(errorMsg)}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-red-500 hover:text-red-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {noticeMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center justify-between">
          <span>{toSafeString(noticeMsg)}</span>
          <button
            type="button"
            onClick={() => setNoticeMsg('')}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#F2E4E9] shadow-[0_4px_20px_rgba(30,27,46,0.03)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#F4EAEE] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Women', 'Men', 'Kids', 'Unisex'].map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setAudienceFilter(seg)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  audienceFilter === seg
                    ? 'bg-[#FCEEF3] text-[#B73262] border border-[#F3C6D7]'
                    : 'bg-[#FFFAFC] text-[#5E575A] border border-[#EFE2E7] hover:bg-[#FAF2F5]'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8589]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category or segment..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E7D8DE] bg-[#FFFDFD] text-xs sm:text-sm text-[#1E1E24] placeholder-[#9A9195] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F4EAEE] bg-[#FFFAFC] text-xs font-semibold text-[#575053]">
                <th className="py-3.5 pl-4 pr-3">Category</th>
                <th className="py-3.5 px-3">Slug</th>
                <th className="py-3.5 px-3">Target Group</th>
                <th className="py-3.5 px-3">Products</th>
                <th className="py-3.5 px-3">Created</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F6ECEF] text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-[#787074]">
                    <div className="inline-flex items-center gap-2">
                      <Loader2
                        size={18}
                        className="animate-spin text-[#D82B6A]"
                      />
                      <span>Loading categories...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-[#787074]">
                    Koi category nahi mili. &ldquo;Add Category&rdquo; par click
                    karke Men, Kids, ya nayi category add karein.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => {
                  const isBusy = busyId === cat.id;
                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-[#FFF9FB] transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-3">
                        <div className="flex items-center gap-3">
                          {cat.image ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-9 h-9 rounded-xl object-cover border border-[#EAD8DF] shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-[#FCE8F0] text-[#B73262] font-bold text-xs flex items-center justify-center shrink-0">
                              {cat.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1E1E24] truncate">
                              {cat.name}
                            </p>
                            {cat.description && (
                              <p className="text-[11px] text-[#787074] truncate max-w-xs">
                                {cat.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-mono text-xs text-[#6E666A] whitespace-nowrap">
                        /{cat.slug}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F8EFF3] text-[#7A3550] text-xs font-medium">
                          {cat.audience}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 font-semibold text-[#1E1E24] whitespace-nowrap">
                        {cat.productCount}
                      </td>

                      <td className="py-3.5 px-3 text-[#5E575A] whitespace-nowrap">
                        {formatDate(cat.createdAt)}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                            cat.isActive
                              ? 'bg-[#E6F7EE] text-[#157A46] border-[#B7E7CE]'
                              : 'bg-[#FFF3E6] text-[#B86A14] border-[#F6D5B0]'
                          }`}
                        >
                          {cat.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            title={
                              cat.isActive ? 'Hide Category' : 'Activate Category'
                            }
                            onClick={() => handleToggleStatus(cat)}
                            className="p-1.5 rounded-lg text-[#686064] hover:bg-[#F7ECF1] hover:text-[#B73262] transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <Power size={15} />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            title="Edit Category"
                            onClick={() => openEditModal(cat)}
                            className="p-1.5 rounded-lg text-[#686064] hover:bg-[#F7ECF1] hover:text-[#B73262] transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            title="Delete Category"
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 rounded-lg text-[#B91C4A] hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        formData={formData}
        onChange={handleFormChange}
        onFileChange={handleFileChange}
        onSubmit={handleSaveCategory}
        submitting={submitting}
        editingCategory={editingCategory}
      />
    </div>
  );
}