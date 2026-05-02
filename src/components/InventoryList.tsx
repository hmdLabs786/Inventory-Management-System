/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Plus, Filter, MoreVertical, Edit2, Trash2, ArrowUpDown } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { CATEGORIES } from '../constants';

interface InventoryListProps {
  products: Product[];
  onAdd: () => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onAdjust: (product: Product) => void;
}

export default function InventoryList({ products, onAdd, onEdit, onDelete, onAdjust }: InventoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">SKU Registry</h2>
          <p className="text-slate-500 mt-1 font-medium">Global tracking across regional hubs.</p>
        </div>
        <button 
          onClick={onAdd}
          className="bg-indigo-600 text-white px-7 py-3.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Filter Bar */}
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Filter by name or SKU..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none font-semibold text-sm text-slate-600 hover:border-slate-300 transition-colors"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Item & SKU</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-center">Health Level</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Pricing</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((product) => {
                const denominator = product.minStockLevel * 2;
                const stockPercent = denominator > 0 
                  ? Math.min(100, (product.currentStock / denominator) * 100) 
                  : (product.currentStock > 0 ? 100 : 0);
                const isCritical = product.currentStock <= product.minStockLevel || product.currentStock === 0;

                return (
                  <tr key={product.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5">
                      <div className="font-bold text-slate-900">{product.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono tracking-tight uppercase">SKU: {product.sku}</div>
                    </td>
                    <td className="px-6 py-5 w-48">
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            product.currentStock === 0 ? "bg-rose-500 w-0" : 
                            product.currentStock <= product.minStockLevel ? "bg-amber-400" : "bg-emerald-500"
                          )}
                          style={{ width: `${stockPercent}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold mt-1.5 flex justify-between uppercase tracking-tighter">
                        <span>{product.currentStock} / {product.minStockLevel * 2}</span>
                        <span className="opacity-60">{product.unit}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider",
                        product.currentStock === 0 ? "bg-rose-100 text-rose-600" :
                        product.currentStock <= product.minStockLevel ? "bg-amber-100 text-amber-600" :
                        "bg-emerald-100 text-emerald-600"
                      )}>
                        {product.currentStock === 0 ? 'Out of Stock' :
                         product.currentStock <= product.minStockLevel ? 'Critical Reorder' : 'Healthy'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-bold text-slate-700 text-sm">{formatCurrency(product.price)}</span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                        <button 
                          onClick={() => onAdjust(product)}
                          className="p-2 hover:bg-white border-transparent border hover:border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 transition-all"
                        >
                          <ArrowUpDown className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onEdit(product)}
                          className="p-2 hover:bg-white border-transparent border hover:border-slate-200 rounded-lg text-slate-500 hover:text-slate-900 transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onDelete(product.id)}
                          className="p-2 hover:bg-white border-transparent border hover:border-slate-200 rounded-lg text-slate-500 hover:text-rose-600 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-slate-400 font-medium italic">No items matching current filter criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
