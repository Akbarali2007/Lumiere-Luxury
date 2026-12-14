import React from 'react';
import { Package, Trash2, Edit3, FileText, Loader2 } from 'lucide-react';

function getPrimaryImage(product) {
  if (product?.image) return product.image;
  if (Array.isArray(product?.images) && product.images.length > 0) {
    const first = product.images[0];
    return typeof first === 'string' ? first : first?.url || '';
  }
  return '';
}

function getImagesCount(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    return product.images.length;
  }
  return product?.image ? 1 : 0;
}

export default function ProductsTable({
  products = [],
  loading,
  deletingId,
  onDelete,
  onOpenModal,
  onEdit,
}) {
  const getStockBadge = (stock) => {
    const qty = Number(stock ?? 0);
    if (qty <= 0) {
      return (
        <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-[#FFE4E6] text-[#E11D48]">
          Out of Stock
        </span>
      );
    }
    if (qty <= 10) {
      return (
        <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-[#FEF3C7] text-[#D97706]">
          Low Stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-[#DCFCE7] text-[#15803D]">
        In Stock
      </span>
    );
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 size={30} className="animate-spin text-[#E04F80]" />
        <p className="text-sm">Loading store catalog...</p>
      </div>
    );
  }

  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center px-4">
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#E04F80] mb-3">
          <Package size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-900">No products found</h3>
        <p className="text-sm text-slate-500 max-w-sm mt-1 mb-4">
          Try adjusting your search or category filter, or add a new item to your catalog.
        </p>
        <button
          type="button"
          onClick={onOpenModal}
          className="px-4 py-2 bg-[#E04F80] hover:bg-[#C93E6D] text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
        >
          + Add Product
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-semibold text-slate-700">
            <th className="py-3.5 px-6">Product</th>
            <th className="py-3.5 px-6">Category</th>
            <th className="py-3.5 px-6">Price</th>
            <th className="py-3.5 px-6">Stock</th>
            <th className="py-3.5 px-6">Status</th>
            <th className="py-3.5 px-6 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {products.map((product, index) => {
            const pid = String(product?._id || product?.id || index);
            const thumb = getPrimaryImage(product);
            const imgCount = getImagesCount(product);

            return (
              <tr key={pid} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-11 h-11 rounded-lg bg-[#F5F5F7] border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center p-1">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={product.title || 'Product'}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Package size={18} className="text-slate-400" />
                      )}
                      {imgCount > 1 && (
                        <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-slate-900/80 text-[9px] font-semibold text-white leading-tight">
                          {imgCount}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 leading-snug">
                        {product.title || 'Untitled Product'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {Number(product.sold ?? 0)} sold | {Number(product.stock ?? 0)} stock
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-4 px-6 text-slate-600 font-medium">
                  {product.category || '-'}
                </td>

                <td className="py-4 px-6 font-medium text-slate-700">
                  ${Number(product.price ?? 0).toFixed(2)}
                </td>

                <td className="py-4 px-6 font-medium text-slate-700">
                  {Number(product.stock ?? 0)}
                </td>

                <td className="py-4 px-6">{getStockBadge(product.stock)}</td>

                <td className="py-4 px-6 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      title="Edit Product"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(pid)}
                      disabled={deletingId === pid}
                      title="Delete Product"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === pid ? (
                        <Loader2 size={14} className="animate-spin text-rose-500" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      title="View / Edit Details"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FileText size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}