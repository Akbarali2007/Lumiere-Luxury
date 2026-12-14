'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import API from '@/services/api';

function extractArray(res, keys = []) {
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

function formatAxisMoney(val) {
  const num = Number(val) || 0;
  if (num >= 1000) {
    const kVal = num / 1000;
    return `$${Number.isInteger(kVal) ? kVal : kVal.toFixed(1)}k`;
  }
  return `$${Math.round(num)}`;
}

function formatTooltipMoney(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);
}

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function SalesChart({ ordersProp }) {
  const [orders, setOrders] = useState(
    Array.isArray(ordersProp) ? ordersProp : []
  );
  const [loading, setLoading] = useState(!Array.isArray(ordersProp));
  const [periodDays, setPeriodDays] = useState(30);
  const [activeIndex, setActiveIndex] = useState(null);

  const loadOrders = useCallback(async () => {
    if (Array.isArray(ordersProp)) {
      setOrders(ordersProp);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await API.get('/orders', {
        withCredentials: true,
        skipAuthToast: true,
      });
      setOrders(extractArray(res, ['orders', 'items']));
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [ordersProp]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const chartModel = useMemo(() => {
    const pointCount = 17;
    const now = new Date();
    const spanMs = periodDays * 24 * 60 * 60 * 1000;
    const windowStart = new Date(now.getTime() - spanMs);
    const stepMs = spanMs / pointCount;

    const rawPoints = Array.from({ length: pointCount }, (_, idx) => {
      const start = new Date(windowStart.getTime() + idx * stepMs);
      const end = new Date(windowStart.getTime() + (idx + 1) * stepMs);
      const label = end.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      });
      return {
        index: idx,
        label,
        start,
        end,
        amount: 0,
        ordersCount: 0,
      };
    });

    for (const order of orders) {
      if (String(order?.status || '').toLowerCase() === 'cancelled') continue;
      const d = order?.createdAt ? new Date(order.createdAt) : null;
      if (!d || Number.isNaN(d.getTime())) continue;

      const amt =
        Number(order?.totalAmount ?? order?.totalPrice ?? order?.amount ?? 0) ||
        0;

      for (let i = 0; i < rawPoints.length; i += 1) {
        const pt = rawPoints[i];
        const isLast = i === rawPoints.length - 1;
        if ((d >= pt.start && d < pt.end) || (isLast && d >= pt.start && d <= now)) {
          pt.amount += amt;
          pt.ordersCount += 1;
          break;
        }
      }
    }

    const maxDataAmount = Math.max(0, ...rawPoints.map((p) => p.amount));
    const stepUnit =
      maxDataAmount > 0
        ? Math.pow(10, Math.floor(Math.log10(maxDataAmount / 4))) *
          Math.ceil(maxDataAmount / 4 / Math.pow(10, Math.floor(Math.log10(maxDataAmount / 4))))
        : 5000;
    const yMax = Math.max(stepUnit * 4, stepUnit);
    const yTicks = [4, 3, 2, 1, 0].map((mult) => stepUnit * mult);

    const svgWidth = 600;
    const svgHeight = 200;
    const plotTop = 14;
    const plotBottom = svgHeight - 8;
    const plotHeight = plotBottom - plotTop;

    const coords = rawPoints.map((pt, idx) => {
      const x =
        rawPoints.length > 1
          ? (idx / (rawPoints.length - 1)) * svgWidth
          : svgWidth / 2;
      const ratio = yMax > 0 ? Math.min(1, Math.max(0, pt.amount / yMax)) : 0;
      const y = plotBottom - ratio * plotHeight;
      return {
        ...pt,
        x,
        y,
        xPercent: (x / svgWidth) * 100,
        yPercent: (y / svgHeight) * 100,
      };
    });

    const linePath = buildSmoothPath(coords);
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x} ${plotBottom} L ${coords[0].x} ${plotBottom} Z`
        : '';

    const bottomTickIndices = [0, 4, 8, 12, rawPoints.length - 1].filter(
      (v, i, arr) => v >= 0 && v < rawPoints.length && arr.indexOf(v) === i
    );

    let peakIndex = 0;
    for (let i = 1; i < coords.length; i += 1) {
      if (coords[i].amount > coords[peakIndex].amount) {
        peakIndex = i;
      }
    }

    return {
      coords,
      linePath,
      areaPath,
      yTicks,
      bottomTicks: bottomTickIndices.map((i) => coords[i]),
      defaultHighlightIndex: peakIndex,
      svgWidth,
      svgHeight,
    };
  }, [orders, periodDays]);

  const highlightedIndex =
    activeIndex !== null && chartModel.coords[activeIndex]
      ? activeIndex
      : chartModel.defaultHighlightIndex;
  const highlightedPoint = chartModel.coords[highlightedIndex] || null;

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#F3E5E9] shadow-sm flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <h3 className="text-base font-bold text-[#1A1A1A]">Sales Overview</h3>

        <div className="relative">
          <select
            aria-label="Sales period"
            value={periodDays}
            onChange={(e) => {
              setPeriodDays(Number(e.target.value));
              setActiveIndex(null);
            }}
            className="appearance-none text-xs font-medium text-[#C83768] bg-transparent pr-5 py-1 rounded-lg hover:bg-[#FAF8F9] focus:outline-none cursor-pointer"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>This Month</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none text-[#C83768] absolute right-0.5 top-1/2 -translate-y-1/2"
          />
        </div>
      </div>

      {/* Chart Area with Left Y-Axis & Smooth Pink Area Curve */}
      <div className="flex items-stretch gap-3">
        {/* Left Y-Axis Labels */}
        <div className="flex flex-col justify-between text-[11px] font-medium text-[#8E8E93] py-2 select-none shrink-0 w-10 text-left">
          {chartModel.yTicks.map((tickVal, idx) => (
            <span key={idx}>{formatAxisMoney(tickVal)}</span>
          ))}
        </div>

        {/* Plot Canvas */}
        <div className="relative flex-1 h-52 select-none">
          {/* Horizontal Dashed Gridlines */}
          <div className="absolute inset-0 flex flex-col justify-between py-3 pointer-events-none">
            {chartModel.yTicks.map((_, idx) => (
              <div
                key={idx}
                className="w-full border-b border-dashed border-[#ECE3E7]"
              />
            ))}
          </div>

          {loading ? (
            <div className="relative z-10 h-full flex items-center justify-center text-xs text-[#8E8E93]">
              Loading sales overview...
            </div>
          ) : (
            <>
              <svg
                viewBox={`0 0 ${chartModel.svgWidth} ${chartModel.svgHeight}`}
                preserveAspectRatio="none"
                className="relative z-10 w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="lumiereSalesAreaGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#E15B88" stopOpacity="0.24" />
                    <stop offset="75%" stopColor="#F5B8CE" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {chartModel.areaPath && (
                  <path
                    d={chartModel.areaPath}
                    fill="url(#lumiereSalesAreaGrad)"
                  />
                )}

                {chartModel.linePath && (
                  <path
                    d={chartModel.linePath}
                    fill="none"
                    stroke="#C83768"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>

              {/* Interactive Hover / Click Columns */}
              <div className="absolute inset-0 z-20 flex">
                {chartModel.coords.map((pt, idx) => (
                  <button
                    key={pt.index}
                    type="button"
                    aria-label={`${pt.label}: ${formatTooltipMoney(pt.amount)}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className="flex-1 h-full bg-transparent cursor-pointer focus:outline-none"
                  />
                ))}
              </div>

              {/* Active Point Marker + Dark Callout Tooltip */}
              {highlightedPoint && (
                <>
                  <div
                    style={{
                      left: `${highlightedPoint.xPercent}%`,
                      top: `${highlightedPoint.yPercent}%`,
                    }}
                    className="pointer-events-none z-20 absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#C83768] ring-4 ring-[#E15B88]/25 transition-all duration-150"
                  />

                  <div
                    style={{
                      left: `${Math.min(86, Math.max(14, highlightedPoint.xPercent))}%`,
                      top: `${Math.max(12, highlightedPoint.yPercent - 18)}%`,
                    }}
                    className="pointer-events-none z-30 absolute -translate-x-1/2 -translate-y-full bg-[#131A2E] text-white px-3 py-1.5 rounded-lg shadow-lg text-center whitespace-nowrap transition-all duration-150"
                  >
                    <p className="text-xs font-bold leading-tight">
                      {formatTooltipMoney(highlightedPoint.amount)}
                    </p>
                    <p className="text-[10px] text-slate-300 leading-tight mt-0.5">
                      {highlightedPoint.label}
                    </p>
                    <span className="w-2 h-2 bg-[#131A2E] rotate-45 absolute left-1/2 -bottom-1 -translate-x-1/2" />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom X-Axis Date Labels */}
      <div className="flex items-center justify-between text-[11px] font-medium text-[#8E8E93] pt-3 pl-12">
        {chartModel.bottomTicks.map((tick) => (
          <span key={tick.index}>{tick.label}</span>
        ))}
      </div>
    </div>
  );
}