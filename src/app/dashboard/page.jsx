import React from 'react';
import MetricCards from '@/components/dashboard/MetricCards';
import SalesChart from '@/components/dashboard/SalesChart';
import BestSellingProducts from '@/components/dashboard/BestSellingProducts';
import RecentOrdersTable from '@/components/dashboard/RecentOrdersTable';
import GrowBusinessBanner from '@/components/dashboard/GrowBusinessBanner';

export const instant = false;

export default function DashboardPage() {
  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-8 font-sans">
      {/* 1. Summary Cards */}
      <section className="w-full min-w-0">
        <MetricCards />
      </section>

      {/* 2. Charts & Top Selling Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 min-w-0">
        <SalesChart />
        <BestSellingProducts />
      </section>

      {/* 3. Orders Table & Business Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 min-w-0">
        <RecentOrdersTable />
        <GrowBusinessBanner />
      </section>
    </div>
  );
}