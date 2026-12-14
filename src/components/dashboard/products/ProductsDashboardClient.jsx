'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/services/productService';
import ProductsHeader from '@/components/dashboard/products/ProductsHeader';
import ProductFilters from '@/components/dashboard/products/ProductFilters';
import ProductsTable from '@/components/dashboard/products/ProductsTable';
import AddProductModal from '@/components/dashboard/products/AddProductModal';
import ToastAlert from '@/components/dashboard/products/ToastAlert';

const INITIAL_FORM = {
  title: '',
  category: 'Bags',
  price: '',
  stock: '',
  description: '',
  image: null,
  images: [],
};

function extractList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

function extractProduct(res) {
  return res?.product || res?.data?.product || res?.data || res || null;
}

export default function ProductsDashboardClient() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imagePreview, setImagePreview] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3500);
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchProducts(searchQuery, selectedCategory);
      setProducts(extractList(response));
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      showToast(
        error?.response?.data?.message || 'Products load karne mein masla aaya.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, showToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetModalState = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData(INITIAL_FORM);
    setImagePreview('');
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData(INITIAL_FORM);
    setImagePreview('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    const existingList =
      Array.isArray(product?.images) && product.images.length > 0
        ? product.images
            .map((img) => (typeof img === 'string' ? img : img?.url || ''))
            .filter(Boolean)
        : product?.image
          ? [product.image]
          : [];

    setEditingProduct(product);
    setFormData({
      title: product?.title || '',
      category: product?.category || 'Bags',
      price: product?.price ?? '',
      stock: product?.stock ?? '',
      description: product?.description || '',
      image: null,
      images: [],
    });
    setImagePreview(existingList[0] || '');
    setIsModalOpen(true);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const filesToUpload =
      Array.isArray(formData.images) && formData.images.length > 0
        ? formData.images.filter((f) => f instanceof File)
        : formData.image instanceof File
          ? [formData.image]
          : [];

    if (!editingProduct && filesToUpload.length < 1) {
      showToast('Kam se kam 1 product image select karein (maximum 4).', 'error');
      return;
    }

    if (filesToUpload.length > 4) {
      showToast('Maximum 4 images allow hain.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append('title', formData.title.trim());
      payload.append('category', formData.category);
      payload.append('price', String(Number(formData.price)));
      payload.append('stock', String(Number(formData.stock)));
      payload.append('description', (formData.description || '').trim());

      filesToUpload.slice(0, 4).forEach((file) => {
        payload.append('images', file);
      });

      if (editingProduct) {
        const editId = String(editingProduct._id || editingProduct.id);
        const res = await updateProduct(editId, payload);
        const updatedProduct = extractProduct(res);
        setProducts((prev) =>
          prev.map((item) => {
            const itemId = String(item._id || item.id);
            return itemId === editId && updatedProduct ? updatedProduct : item;
          })
        );
        showToast('Product updated successfully!', 'success');
      } else {
        const res = await createProduct(payload);
        const createdProduct = extractProduct(res);
        if (createdProduct) {
          setProducts((prev) => [createdProduct, ...prev]);
        } else {
          await loadProducts();
        }
        showToast('Product added successfully!', 'success');
      }

      resetModalState();
    } catch (error) {
      console.error('Error saving product:', error);
      showToast(
        error?.response?.data?.message || 'Product save karne mein masla aaya.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!id || deletingId) return;
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      setDeletingId(id);
      await deleteProduct(id);
      setProducts((prev) =>
        prev.filter((item) => String(item?._id || item?.id) !== String(id))
      );
      showToast('Product deleted successfully.', 'success');
    } catch (error) {
      console.error('Error deleting product:', error);
      showToast(
        error?.response?.data?.message || 'Failed to delete product.',
        'error'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product?.title || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || product?.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#F8F7FA] text-slate-800  p-4 sm:p-1 space-y-4 font-sans">
      <ToastAlert show={toast.show} message={toast.message} type={toast.type} />

      <ProductsHeader onOpenModal={handleOpenAddModal} products={products} />

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-visible">
        <ProductFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        <ProductsTable
          products={filteredProducts}
          loading={loading}
          deletingId={deletingId}
          onDelete={handleDeleteProduct}
          onOpenModal={handleOpenAddModal}
          onEdit={handleOpenEditModal}
        />
      </div>

      <AddProductModal
        isOpen={isModalOpen}
        onClose={resetModalState}
        formData={formData}
        setFormData={setFormData}
        imagePreview={imagePreview}
        setImagePreview={setImagePreview}
        onSubmit={handleSubmitProduct}
        submitting={submitting}
        editingProduct={editingProduct}
      />
    </div>
  );
}