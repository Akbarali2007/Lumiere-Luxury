'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, FolderPlus, Upload } from 'lucide-react';

const AUDIENCE_GROUPS = ['All', 'Women', 'Men', 'Kids', 'Unisex'];

export default function CategoryFormModal({
  isOpen,
  onClose,
  formData,
  onChange,
  onFileChange,
  onSubmit,
  submitting,
  editingCategory,
}) {
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setPreviewUrl('');
      return;
    }

    if (formData.imageFile instanceof File) {
      const objectUrl = URL.createObjectURL(formData.imageFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }

    setPreviewUrl(formData.image || '');
  }, [isOpen, formData.imageFile, formData.image]);

  if (!isOpen) return null;

  const handleFileInput = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size 5MB se kam hona chahiye.');
      e.target.value = '';
      return;
    }

    onFileChange(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#F0E2E7] max-w-md w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#F4EAEE] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF0F5] text-[#D82B6A] flex items-center justify-center">
              <FolderPlus size={18} />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1E1E24]">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h3>
              <p className="text-xs text-[#6E666A]">
                Women, Men, ya Kids ke liye category aur image save karein
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E666A] hover:bg-[#F8EFF2] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-xs sm:text-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Category Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={onChange}
              placeholder="e.g. Men Watches, Kids Bags, Luxury Handbags"
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2.5 text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3A3537]">
                Target Group / Segment
              </label>
              <select
                name="audience"
                value={formData.audience}
                onChange={onChange}
                className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3 py-2.5 text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
              >
                {AUDIENCE_GROUPS.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3A3537]">
                Visibility Status
              </label>
              <select
                name="isActive"
                value={formData.isActive ? 'active' : 'inactive'}
                onChange={(e) =>
                  onChange({
                    target: {
                      name: 'isActive',
                      value: e.target.value === 'active',
                    },
                  })
                }
                className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3 py-2.5 text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
              >
                <option value="active">Active (Storefront)</option>
                <option value="inactive">Hidden / Inactive</option>
              </select>
            </div>
          </div>

          {/* Category Image File Upload + Preview */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#3A3537] block">
              Category Image (JPG, PNG, WEBP, AVIF • Max 5MB)
            </label>

            <div className="flex items-center gap-3.5">
              {previewUrl ? (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E5D7DC] shrink-0 bg-[#FFF9FB]">
                  <img
                    src={previewUrl}
                    alt="Category preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    title="Remove selected image"
                    onClick={() => {
                      onFileChange(null);
                      onChange({ target: { name: 'image', value: '' } });
                    }}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  >
                    <X size={11} />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-xl border border-dashed border-[#DFCFD5] bg-[#FFFDFD] flex items-center justify-center text-[#9A9195] shrink-0">
                  <Upload size={18} />
                </div>
              )}

              <label className="flex-1 flex flex-col items-center justify-center px-3 py-3 rounded-xl border border-dashed border-[#E2C6D0] bg-[#FFF9FB] hover:bg-[#FCEEF3] text-center cursor-pointer transition-colors">
                <span className="text-xs font-semibold text-[#B73262]">
                  {formData.imageFile ? formData.imageFile.name : 'Choose image file'}
                </span>
                <span className="text-[11px] text-[#787074] mt-0.5">
                  Uploads directly to Cloudinary
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp,image/avif"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Or Direct Image URL (Optional)
            </label>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={onChange}
              placeholder="https://res.cloudinary.com/..."
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2 text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A3537]">
              Description (Optional)
            </label>
            <textarea
              name="description"
              rows={2}
              value={formData.description}
              onChange={onChange}
              placeholder="Short description for this category..."
              className="w-full rounded-xl border border-[#DFCFD5] bg-white px-3.5 py-2 text-[#1E1E24] focus:outline-none focus:border-[#D82B6A]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F4EAEE]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E5D7DC] text-xs font-semibold text-[#4C4548] hover:bg-[#FAF2F5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
              }}
              className="px-4 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              <span>{editingCategory ? 'Update Category' : 'Save Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}