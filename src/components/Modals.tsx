/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../constants';
import { cn } from '../lib/utils';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-200">
        <div className="flex items-center justify-between p-8 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200/50 rounded-xl transition-all text-slate-400 hover:text-slate-900">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

interface ProductModalProps {
  product?: Partial<Product>;
  onSave: (data: Partial<Product>) => void;
  onClose: () => void;
}

export function ProductModal({ product, onSave, onClose }: ProductModalProps) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    category: product?.category || CATEGORIES[0],
    currentStock: product?.currentStock || 0,
    minStockLevel: product?.minStockLevel || 10,
    price: product?.price || 0,
    unit: product?.unit || 'units',
    description: product?.description || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal title={product?.id ? 'Edit System Entry' : 'New Product Registry'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Internal Identifier (Name)</label>
            <input 
              required
              type="text"
              placeholder="e.g., Enterprise Blade Server"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">SKU Code</label>
            <input 
              required
              type="text"
              placeholder="SKU-XXXX"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-sm"
              value={formData.sku}
              onChange={(e) => setFormData({...formData, sku: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Category</label>
            <select 
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-sm text-slate-700"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Initial Volume</label>
            <input 
              required
              type="number"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold"
              value={formData.currentStock}
              onChange={(e) => setFormData({...formData, currentStock: parseInt(e.target.value) || 0})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Safety Buffer</label>
            <input 
              required
              type="number"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold"
              value={formData.minStockLevel}
              onChange={(e) => setFormData({...formData, minStockLevel: parseInt(e.target.value) || 0})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Unit Valuation ($)</label>
            <input 
              required
              type="number"
              step="0.01"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">UOM (e.g., pcs)</label>
            <input 
              required
              type="text"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold"
              value={formData.unit}
              onChange={(e) => setFormData({...formData, unit: e.target.value})}
            />
          </div>
        </div>
        <button 
          type="submit"
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all text-sm"
        >
          {product?.id ? 'DEPLOY UPDATE' : 'AUTHORIZE REGISTRY'}
        </button>
      </form>
    </Modal>
  );
}

interface AdjustModalProps {
  product: Product;
  onAdjust: (qty: number, reason: string) => void;
  onClose: () => void;
}

export function AdjustModal({ product, onAdjust, onClose }: AdjustModalProps) {
  const [qty, setQty] = useState(1);
  const [type, setType] = useState<'in' | 'out'>('in');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdjust(type === 'in' ? qty : -qty, reason);
  };

  return (
    <Modal title={`Stock Adjustment: ${product.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl mb-6 shadow-inner">
          <button 
            type="button"
            onClick={() => setType('in')}
            className={cn(
              "flex-1 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
              type === 'in' ? "bg-white shadow-md text-emerald-600" : "text-slate-400 hover:text-slate-600"
            )}
          > 
            Inventory Pulse (In)
          </button>
          <button 
            type="button"
            onClick={() => setType('out')}
            className={cn(
              "flex-1 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
              type === 'out' ? "bg-white shadow-md text-rose-600" : "text-slate-400 hover:text-slate-600"
            )}
          > 
            Outbound Flow (Out)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Volume Quantity</label>
            <input 
              required
              type="number"
              min="1"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold"
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Current Status</label>
            <div className="px-5 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 font-bold text-white shadow-xl shadow-slate-900/10">
              {product.currentStock} {product.unit}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Transaction Protocol (Note)</label>
          <textarea 
            required
            className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/30 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 h-32 resize-none font-medium text-slate-700"
            placeholder="Document the cause for this volume shift..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>

        <button 
          type="submit"
          disabled={!reason}
          className={cn(
            "w-full py-4 rounded-2xl font-black uppercase tracking-widest text-white shadow-xl transition-all active:scale-95 text-sm",
            type === 'in' ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20" : "bg-rose-600 hover:bg-rose-700 shadow-rose-500/20",
            !reason && "opacity-50 cursor-not-allowed"
          )}
        >
          Execute Adjustment
        </button>
      </form>
    </Modal>
  );
}
