'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { X } from 'lucide-react';
import API from '@/services/api';
import {
  normalizeStatus,
  toBackendStatus,
  toSafeString,
  getOrderIdDisplay,
  getCustomerInfo,
} from '@/components/dashboard/orders/ordersHelpers';
import OrdersKpiStrip from '@/components/dashboard/orders/OrdersKpiStrip';
import OrdersTableCard from '@/components/dashboard/orders/OrdersTableCard';
import OrderInsightsSidebar from '@/components/dashboard/orders/OrderInsightsSidebar';
import OrderManageModal from '@/components/dashboard/orders/OrderManageModal';

export default function OrdersDashboardClient() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [activeOrder, setActiveOrder] = useState(null);
  const [modalStatus, setModalStatus] = useState('In Progress');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const updateStatusRequest = async (orderId, payload) => {
    try {
      return await API.put(`/orders/${orderId}/status`, payload, {
        withCredentials: true,
      });
    } catch (putErr) {
      if (putErr?.message === 'Network Error' && !putErr?.response) {
        return await API.patch(`/orders/${orderId}/status`, payload, {
          withCredentials: true,
        });
      }
      throw putErr;
    }
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await API.get('/orders', { withCredentials: true });
      const list =
        res?.orders ??
        res?.data?.orders ??
        (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      setOrders(Array.isArray(list) ? list : []);
    } catch (err) {
      setOrders([]);
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Orders load karne mein masla aaya.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const stats = useMemo(() => {
    const counts = {
      total: orders.length,
      pending: 0,
      inProgress: 0,
      shipped: 0,
      delivered: 0,
    };
    for (const order of orders) {
      const st = normalizeStatus(order?.status);
      if (st === 'Pending') counts.pending += 1;
      else if (st === 'In Progress') counts.inProgress += 1;
      else if (st === 'Shipped') counts.shipped += 1;
      else if (st === 'Delivered') counts.delivered += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const st = normalizeStatus(order?.status);
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (!q) return true;

      const idText = getOrderIdDisplay(order).toLowerCase();
      const rawId = toSafeString(order?._id, '').toLowerCase();
      const { name, email } = getCustomerInfo(order);

      return (
        idText.includes(q) ||
        rawId.includes(q) ||
        name.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, safeCurrentPage, pageSize]);

  const locationInsights = useMemo(() => {
    if (!orders.length) return [];
    const map = new Map();
    for (const order of orders) {
      const { country } = getCustomerInfo(order);
      const label = toSafeString(country, 'Other') || 'Other';
      map.set(label, (map.get(label) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([label, count]) => ({
        label,
        count,
        percent: Math.round((count / orders.length) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [orders]);

  const paymentInsights = useMemo(() => {
    if (!orders.length) return [];
    const map = new Map();
    for (const order of orders) {
      const method = toSafeString(
        order?.paymentMethod || order?.payment?.method || 'COD',
        'COD'
      );
      map.set(method, (map.get(method) || 0) + 1);
    }
    const palette = ['#D82B6A', '#6C5CE7', '#E17055', '#00B894', '#FDCB6E'];
    return Array.from(map.entries()).map(([method, count], idx) => ({
      method,
      count,
      percent: Math.round((count / orders.length) * 100),
      color: palette[idx % palette.length],
    }));
  }, [orders]);

  const handleUpdateOrderStatus = async (
    orderId,
    nextStatus,
    extraPayload = {}
  ) => {
    if (!orderId) return;
    setUpdatingId(toSafeString(orderId));
    setErrorMsg('');
    setNoticeMsg('');

    try {
      const backendStatus = toBackendStatus(nextStatus);
      const payload = { status: backendStatus, ...extraPayload };
      const res = await updateStatusRequest(orderId, payload);
      const updatedDoc = res?.order ?? res?.data?.order ?? res?.data;

      setOrders((prev) =>
        prev.map((item) => {
          const itemId = item?._id || item?.id;
          if (toSafeString(itemId) !== toSafeString(orderId)) return item;
          return updatedDoc && typeof updatedDoc === 'object'
            ? { ...item, ...updatedDoc, status: backendStatus }
            : { ...item, status: backendStatus, ...extraPayload };
        })
      );

      setNoticeMsg(
        `Order ${toSafeString(orderId).slice(-6).toUpperCase()} "${toSafeString(nextStatus)}" update ho gaya hai.`
      );

      if (
        activeOrder &&
        toSafeString(activeOrder._id || activeOrder.id) === toSafeString(orderId)
      ) {
        setActiveOrder((prev) =>
          prev ? { ...prev, status: backendStatus, ...extraPayload } : null
        );
      }
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Order status update nahi ho saka.'
        )
      );
    } finally {
      setUpdatingId('');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!orderId) return;
    setDeletingId(toSafeString(orderId));
    setErrorMsg('');
    setNoticeMsg('');

    try {
      await API.delete(`/orders/${orderId}`, { withCredentials: true });
      setOrders((prev) =>
        prev.filter(
          (item) => toSafeString(item?._id || item?.id) !== toSafeString(orderId)
        )
      );
      setSelectedIds((prev) =>
        prev.filter((id) => toSafeString(id) !== toSafeString(orderId))
      );
      if (
        activeOrder &&
        toSafeString(activeOrder._id || activeOrder.id) === toSafeString(orderId)
      ) {
        setActiveOrder(null);
      }
      setNoticeMsg('Order delete kar diya gaya hai.');
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Order delete nahi ho saka.'
        )
      );
    } finally {
      setDeletingId('');
    }
  };

  const handleBulkStatusUpdate = async (bulkStatus) => {
    if (!selectedIds.length) {
      setErrorMsg('Pehle kam az kam aik order select karein.');
      return;
    }

    setErrorMsg('');
    setNoticeMsg('');
    setUpdatingId('BULK');

    try {
      const backendStatus = toBackendStatus(bulkStatus);
      await Promise.all(
        selectedIds.map((id) =>
          updateStatusRequest(id, { status: backendStatus })
        )
      );

      setOrders((prev) =>
        prev.map((item) => {
          const id = toSafeString(item?._id || item?.id);
          return selectedIds.includes(id)
            ? { ...item, status: backendStatus }
            : item;
        })
      );

      setNoticeMsg(
        `${selectedIds.length} orders "${toSafeString(bulkStatus)}" mein update ho gaye hain.`
      );
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Bulk update mein masla aaya.'
        )
      );
    } finally {
      setUpdatingId('');
    }
  };

  const toggleSelectRow = (id) => {
    const idStr = toSafeString(id);
    setSelectedIds((prev) =>
      prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr]
    );
  };

  const toggleSelectAllPage = () => {
    const pageIds = paginatedOrders
      .map((o) => toSafeString(o?._id || o?.id || ''))
      .filter(Boolean);
    const allSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const openOrderDrawer = (order) => {
    setActiveOrder(order);
    setModalStatus(normalizeStatus(order?.status));
    setTrackingNumber(
      toSafeString(
        order?.trackingNumber || order?.shipping?.trackingNumber || '',
        ''
      )
    );
    setAdminNote(toSafeString(order?.adminNote || '', ''));
  };

  const safeError = errorMsg ? toSafeString(errorMsg) : '';
  const safeNotice = noticeMsg ? toSafeString(noticeMsg) : '';

  return (
    <div
      data-segment="dashboard-orders"
      className="min-h-screen bg-[#FDF6F8] text-[#1E1E24] p-4 sm:p-1 space-y-4"
    >
      <OrdersKpiStrip
        stats={stats}
        loading={loading}
        selectedCount={selectedIds.length}
        statusFilter={statusFilter}
        onSelectFilter={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        onBulkStatusUpdate={handleBulkStatusUpdate}
      />

      {safeError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 flex items-center justify-between">
          <span>{safeError}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-red-500 hover:text-red-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {safeNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center justify-between">
          <span>{safeNotice}</span>
          <button
            type="button"
            onClick={() => setNoticeMsg('')}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <OrdersTableCard
          loading={loading}
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          paginatedOrders={paginatedOrders}
          totalFilteredCount={filteredOrders.length}
          selectedIds={selectedIds}
          onToggleSelectRow={toggleSelectRow}
          onToggleSelectAllPage={toggleSelectAllPage}
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          updatingId={updatingId}
          deletingId={deletingId}
          onQuickStatus={(id, nextSt) => handleUpdateOrderStatus(id, nextSt)}
          onOpenOrder={openOrderDrawer}
          onDeleteOrder={handleDeleteOrder}
        />

        <OrderInsightsSidebar
          locationInsights={locationInsights}
          paymentInsights={paymentInsights}
        />
      </div>

      <OrderManageModal
        order={activeOrder}
        modalStatus={modalStatus}
        onModalStatusChange={setModalStatus}
        trackingNumber={trackingNumber}
        onTrackingChange={setTrackingNumber}
        adminNote={adminNote}
        onNoteChange={setAdminNote}
        updatingId={updatingId}
        onClose={() => setActiveOrder(null)}
        onSaveStatus={handleUpdateOrderStatus}
      />
    </div>
  );
}