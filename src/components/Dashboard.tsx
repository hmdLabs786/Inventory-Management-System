/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Package, AlertTriangle, TrendingDown, ArrowUpRight } from 'lucide-react';
import { Product, StockTransaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface DashboardProps {
  products: Product[];
  transactions: StockTransaction[];
}

export default function Dashboard({ products, transactions }: DashboardProps) {
  const lowStockCount = products.filter(p => p.currentStock <= p.minStockLevel).length;
  const outOfStockCount = products.filter(p => p.currentStock === 0).length;
  const totalValue = products.reduce((acc, p) => acc + (p.currentStock * p.price), 0);
  
  // Prepare chart data
  const categoryData = products.reduce((acc: any[], product) => {
    const existing = acc.find(a => a.name === product.category);
    if (existing) {
      existing.value += product.currentStock;
    } else {
      acc.push({ name: product.category, value: product.currentStock });
    }
    return acc;
  }, []);

  const stats = [
    { label: 'Total SKUs', value: products.length, icon: Package, color: 'text-slate-600', bg: 'bg-slate-100', detail: '+12 added today' },
    { label: 'Low Stock', value: lowStockCount, icon: TrendingDown, color: 'text-rose-500', bg: 'bg-rose-50', detail: 'Action required' },
    { label: 'Out of Stock', value: outOfStockCount, icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50', detail: 'Critical outage' },
    { label: 'AI Alerts', value: '8 Active', icon: ArrowUpRight, color: 'text-indigo-600', bg: 'bg-indigo-50/50', detail: 'Demand spike expected' },
  ];

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-sm">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-8 border border-slate-100">
          <Package className="w-10 h-10 text-slate-300" />
        </div>
        <h2 className="text-3xl font-bold mb-3 tracking-tight text-slate-900">Global Inventory Control</h2>
        <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-normal">
          Your dashboard is ready for deployment. Start by populating your SKU registry to activate live tracking.
        </p>
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('open-product-modal'))}
          className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2"
        >
          <Package className="w-5 h-5" />
          Add First SKU
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Global Inventory Control</h2>
          <p className="text-slate-500 mt-1 font-medium italic">Live tracking across regional hubs</p>
        </div>
        <div className="bg-white px-5 py-2.5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
          <span className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            AI Engine Active
          </span>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={cn(
              "p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full",
              stat.label === 'AI Alerts' && "bg-indigo-50/30 border-indigo-200"
            )}
          >
            <div className="flex items-center justify-between mb-4">
              <span className={cn("text-[10px] font-bold uppercase tracking-widest", stat.color.replace('text-', 'text-opacity-70 text-'))}>
                {stat.label}
              </span>
              <div className={cn("p-2 rounded-lg", stat.bg)}>
                <stat.icon className={cn("w-4 h-4", stat.color)} />
              </div>
            </div>
            <h3 className={cn("text-2xl font-bold", stat.color === 'text-slate-600' ? 'text-slate-900' : stat.color)}>
              {stat.label === 'Inventory Value' ? stat.value : stat.value}
            </h3>
            <p className="text-[11px] text-slate-400 mt-2 font-medium">{stat.detail}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Distribution */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Critical Category Levels</h3>
            <span className="text-xs font-semibold text-indigo-600">Global Aggregation</span>
          </div>
          <div className="p-8">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#F8FAFC' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Alert Feed</h3>
          </div>
          <div className="p-6 flex-1 space-y-5">
            {transactions.slice(0, 5).map((t, idx) => {
              const product = products.find(p => p.id === t.productId);
              return (
                <div key={t.id} className="flex gap-4 items-start">
                  <div className={cn(
                    "w-2 h-2 rounded-full mt-1.5 shrink-0 animate-pulse",
                    t.type === 'in' ? 'bg-emerald-500' : 'bg-rose-500'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600 leading-tight">
                      <span className="font-bold text-slate-900">{t.type === 'in' ? 'Stock In:' : 'Outbound:'}</span> {product?.name || 'Unknown'} detected.
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">Qty: {t.quantity} • {t.reason}</p>
                  </div>
                </div>
              );
            })}
            {transactions.length === 0 && (
              <div className="text-center py-12 text-slate-400 font-medium italic text-sm">
                Quiet period. No recent pulses detected.
              </div>
            )}
          </div>
          <div className="p-6 pt-0 mt-auto">
            <button className="w-full py-3 bg-slate-50 rounded-xl text-xs font-bold text-slate-900 border border-slate-100 hover:bg-slate-100 transition-colors">
              VIEW HISTORICAL LOGS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
