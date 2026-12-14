import React from 'react';
import { Plus, Layers, PackageCheck, AlertTriangle, PackageX } from 'lucide-react';

export default function ProductsHeader({ onOpenModal, products = [] }) {
  const totalProducts = products.length;
  const activeStock = products.filter((p) => Number(p.stock) > 10).length;
  const lowStock = products.filter(
    (p) => Number(p.stock) > 0 && Number(p.stock) <= 10
  ).length;
  const outOfStock = products.filter((p) => Number(p.stock) <= 0).length;

  const stats = [
    {
      label: 'Total Products',
      value: totalProducts.toLocaleString(),
      trend: '↗ 1.2%',
      trendColor: 'text-emerald-600',
      icon: Layers,
      iconBg: 'bg-[#FCE8F0]',
      iconColor: 'text-[#E04F80]',
    },
    {
      label: 'Active Stock',
      value: activeStock.toLocaleString(),
      trend: '↗ 1.2%',
      trendColor: 'text-emerald-600',
      icon: PackageCheck,
      iconBg: 'bg-[#FCE8F0]',
      iconColor: 'text-[#E04F80]',
    },
    {
      label: 'Low Stock',
      value: lowStock.toLocaleString(),
      trend: '↗ 1.2%',
      trendColor: 'text-amber-500',
      icon: AlertTriangle,
      iconBg: 'bg-[#FEF3C7]',
      iconColor: 'text-amber-500',
    },
    {
      label: 'Out of Stock',
      value: outOfStock.toLocaleString(),
      trend: '↘ 0.2%',
      trendColor: 'text-rose-500',
      icon: PackageX,
      iconBg: 'bg-[#FFE4E6]',
      iconColor: 'text-rose-500',
    },
  ];

  return (
    <div className="mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
        {stats.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-full ${stat.iconBg} ${stat.iconColor} flex items-center justify-center shrink-0`}
              >
                <IconComponent size={20} strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">
                  {stat.label}
                </p>
                <p className="text-xl font-bold text-slate-900 mt-0.5 leading-tight">
                  {stat.value}
                </p>
                <p className={`text-[11px] font-semibold mt-1 ${stat.trendColor}`}>
                  {stat.trend}
                </p>
              </div>
            </div>
          );
        })}

        {/* Add Product Adjusted Inside Summary Cards Grid */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-center items-center text-center gap-2">
          <p className="text-xs font-medium text-slate-500">New Inventory</p>
          <button
            type="button"
            onClick={onOpenModal}
            style={{
              background: 'linear-gradient(90deg, #E15B88 0%, #B73262 100%)',
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Product</span>
          </button>
        </div>
      </div>
    </div>
  );
}