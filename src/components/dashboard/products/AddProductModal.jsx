import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2, Trash2 } from 'lucide-react';
import API from '@/services/api';

const MAX_IMAGES = 4;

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

export default function AddProductModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  imagePreview,
  setImagePreview,
  onSubmit,
  submitting,
  editingProduct,
}) {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    const loadServerCategories = async () => {
      setLoadingCategories(true);
      try {
        const res = await API.get('/categories', {
          withCredentials: true,
          skipAuthToast: true,
        });
        const list = extractCategoriesList(res);
        if (active && list.length > 0) {
          setCategories(list);
          setLoadingCategories(false);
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
          setCategories(Array.from(new Set(localNames)));
        } catch {
          setCategories([]);
        }
      }
      if (active) setLoadingCategories(false);
    };

    loadServerCategories();
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setFileError('');
      return;
    }

    const createdUrls = [];

    if (Array.isArray(formData?.images) && formData.images.length > 0) {
      const filesOnly = formData.images
        .filter((f) => f instanceof File)
        .slice(0, MAX_IMAGES);
      if (filesOnly.length > 0) {
        const urls = filesOnly.map((file) => {
          const u = URL.createObjectURL(file);
          createdUrls.push(u);
          return u;
        });
        setSelectedFiles(filesOnly);
        setPreviews(urls);
        return () => {
          createdUrls.forEach((u) => URL.revokeObjectURL(u));
        };
      }
    }

    if (formData?.image instanceof File) {
      const u = URL.createObjectURL(formData.image);
      createdUrls.push(u);
      setSelectedFiles([formData.image]);
      setPreviews([u]);
      return () => {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      };
    }

    const existingImages =
      Array.isArray(editingProduct?.images) && editingProduct.images.length > 0
        ? editingProduct.images
            .map((img) => (typeof img === 'string' ? img : img?.url || ''))
            .filter(Boolean)
            .slice(0, MAX_IMAGES)
        : imagePreview
          ? [imagePreview]
          : [];

    setSelectedFiles([]);
    setPreviews(existingImages);
  }, [isOpen, editingProduct]);

  useEffect(() => {
    if (!isOpen || categories.length === 0) return;
    const currentCat = String(formData?.category || '').trim();
    if (!currentCat || !categories.includes(currentCat)) {
      setFormData((prev) => ({
        ...prev,
        category: currentCat || categories[0],
      }));
    }
  }, [isOpen, categories]);

  if (!isOpen) return null;

  const syncImagesState = (nextFiles, nextPreviews) => {
    setSelectedFiles(nextFiles);
    setPreviews(nextPreviews);

    setFormData((prev) => ({
      ...prev,
      image: nextFiles[0] || null,
      images: nextFiles,
    }));

    if (typeof setImagePreview === 'function') {
      setImagePreview(nextPreviews[0] || '');
    }
  };

  const handleImageChange = (e) => {
    const incoming = Array.from(e.target.files || []);
    setFileError('');
    if (incoming.length === 0) return;

    const remaining = MAX_IMAGES - selectedFiles.length;
    if (remaining <= 0) {
      setFileError(`Maximum ${MAX_IMAGES} images allow hain.`);
      e.target.value = '';
      return;
    }

    let filesToAdd = incoming;
    if (incoming.length > remaining) {
      filesToAdd = incoming.slice(0, remaining);
      setFileError(
        `Maximum ${MAX_IMAGES} images allow hain — baaki files skip kar di gayi hain.`
      );
    }

    const newUrls = filesToAdd.map((file) => URL.createObjectURL(file));
    const mergedFiles = [...selectedFiles, ...filesToAdd].slice(0, MAX_IMAGES);
    const mergedPreviews = [...previews, ...newUrls].slice(0, MAX_IMAGES);

    syncImagesState(mergedFiles, mergedPreviews);
    e.target.value = '';
  };

  const handleRemoveImage = (indexToRemove) => {
    setFileError('');
    const target = previews[indexToRemove];
    if (target && target.startsWith('blob:')) {
      URL.revokeObjectURL(target);
    }

    const nextFiles = selectedFiles.filter((_, idx) => idx !== indexToRemove);
    const nextPreviews = previews.filter((_, idx) => idx !== indexToRemove);
    syncImagesState(nextFiles, nextPreviews);
  };

  const optionList = Array.from(
    new Set([
      ...(formData?.category ? [String(formData.category).trim()] : []),
      ...categories,
    ])
  ).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Product Images (Min 1, Max {MAX_IMAGES}) *
              </label>
              <span className="text-[11px] font-medium text-slate-500">
                {previews.length}/{MAX_IMAGES} selected
              </span>
            </div>

            {previews.length < MAX_IMAGES && (
              <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-200 hover:border-[#E04F80] rounded-xl bg-slate-50/70 cursor-pointer transition-colors">
                <div className="flex flex-col items-center text-slate-500 px-3 text-center">
                  <Upload size={20} className="text-[#E04F80] mb-1" />
                  <span className="text-xs font-medium">
                    Click to select 1 to {MAX_IMAGES - previews.length} photo(s)
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    PNG, JPG, WEBP up to 5MB each (Max {MAX_IMAGES})
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            {previews.length > 0 && (
              <div className="grid grid-cols-4 gap-2.5 mt-3">
                {previews.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="relative aspect-square rounded-xl border border-slate-200 bg-slate-50 overflow-hidden"
                  >
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-[9px] font-medium text-white">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      title="Remove image"
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/95 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {fileError && (
              <p className="text-[11px] text-rose-600 mt-1.5">{fileError}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Leather Shoulder Bag"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E04F80]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                required
                disabled={loadingCategories && optionList.length === 0}
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#E04F80]"
              >
                {optionList.length === 0 ? (
                  <option value="">
                    {loadingCategories ? 'Loading...' : 'No categories found'}
                  </option>
                ) : (
                  optionList.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="88.00"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E04F80]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Stock Qty *
              </label>
              <input
                type="number"
                min="0"
                required
                placeholder="63"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E04F80]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Crafted from full-grain Italian leather..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#E04F80] resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold text-white bg-[#E04F80] hover:bg-[#C93E6D] shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              <span>
                {submitting
                  ? 'Saving...'
                  : editingProduct
                    ? 'Update Product'
                    : 'Save Product'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}