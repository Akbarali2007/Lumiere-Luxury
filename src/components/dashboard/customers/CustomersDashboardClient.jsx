'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { X } from 'lucide-react';
import API from '@/services/api';
import {
  toSafeString,
  normalizeCustomer,
} from '@/components/dashboard/customers/customersHelpers';
import CustomersKpiStrip from '@/components/dashboard/customers/CustomersKpiStrip';
import CustomersTableCard from '@/components/dashboard/customers/CustomersTableCard';
import CustomerDetailsModal from '@/components/dashboard/customers/CustomerDetailsModal';

function extractArray(res, keys = []) {
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

export default function CustomersDashboardClient() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const pageSize = 8;

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const ordersRes = await API.get('/orders', {
        withCredentials: true,
        skipAuthToast: true,
      }).catch(() => null);
      const ordersList = extractArray(ordersRes, ['orders', 'items']);

      const orderStatsByUser = new Map();
      for (const order of ordersList) {
        const u =
          typeof order?.userId === 'object' && order?.userId !== null
            ? order.userId
            : null;
        const uid = toSafeString(u?._id || u?.id || order?.userId || '');
        const key = uid || toSafeString(order?.address?.email || order?.address?.fullName || '');
        if (!key) continue;

        const prev = orderStatsByUser.get(key) || {
          ordersCount: 0,
          totalSpent: 0,
          lastOrderDate: null,
          sampleOrder: order,
        };
        prev.ordersCount += 1;
        prev.totalSpent +=
          Number(order?.totalAmount ?? order?.totalPrice ?? order?.amount ?? 0) || 0;
        if (!prev.lastOrderDate || new Date(order?.createdAt) > new Date(prev.lastOrderDate)) {
          prev.lastOrderDate = order?.createdAt || null;
        }
        orderStatsByUser.set(key, prev);
      }

      let usersList = [];
      for (const endpoint of ['/users', '/admin/users']) {
        try {
          const uRes = await API.get(endpoint, {
            withCredentials: true,
            skipAuthToast: true,
          });
          const extracted = extractArray(uRes, ['users', 'customers']);
          if (extracted.length > 0) {
            usersList = extracted;
            break;
          }
        } catch {
          // Fallback to orders-derived customers if dedicated endpoint isn't present
        }
      }

      if (usersList.length > 0) {
        const merged = usersList
          .filter((u) => toSafeString(u?.role || 'customer').toLowerCase() !== 'admin')
          .map((u) => {
            const uid = toSafeString(u?._id || u?.id || '');
            return normalizeCustomer(u, orderStatsByUser.get(uid) || null);
          });
        setCustomers(merged);
      } else {
        const derived = Array.from(orderStatsByUser.entries()).map(
          ([key, info]) => {
            const src = info.sampleOrder || {};
            return normalizeCustomer(
              {
                _id: key,
                userId: src.userId,
                address: src.address,
                createdAt: info.lastOrderDate,
              },
              info
            );
          }
        );
        setCustomers(derived);
      }
    } catch (err) {
      setCustomers([]);
      setErrorMsg(
        toSafeString(
          err?.data?.message || err?.response?.data?.message || err?.message,
          'Customers load karne mein masla aaya.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const stats = useMemo(() => {
    let active = 0;
    let repeatBuyers = 0;
    let totalRevenue = 0;

    for (const c of customers) {
      if (c.isActive) active += 1;
      if (c.ordersCount >= 2) repeatBuyers += 1;
      totalRevenue += Number(c.totalSpent || 0);
    }

    return {
      total: customers.length,
      active,
      repeatBuyers,
      totalRevenue,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter === 'Active' && !c.isActive) return false;
      if (statusFilter === 'Repeat' && c.ordersCount < 2) return false;
      if (!q) return true;

      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedCustomers = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, safeCurrentPage, pageSize]);

  return (
    <div
      data-segment="dashboard-customers"
      className="min-h-screen bg-[#FDF6F8] text-[#1E1E24] p-4 sm:p-1 space-y-4"
    >
      <CustomersKpiStrip
        stats={stats}
        loading={loading}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setCurrentPage(1);
        }}
        onRefresh={loadCustomers}
      />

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

      <CustomersTableCard
        loading={loading}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        paginatedCustomers={paginatedCustomers}
        totalFilteredCount={filteredCustomers.length}
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onSelectCustomer={(customer) => setSelectedCustomer(customer)}
      />

      <CustomerDetailsModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </div>
  );
}