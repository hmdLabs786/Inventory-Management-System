/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PredictionData, Product } from '../types';
import { TrendingUp, Sparkles, AlertCircle, ShoppingCart, Calendar } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface PredictionsPanelProps {
  predictions: PredictionData[];
  products: Product[];
  onReorder: (productId: string, quantity: number) => void;
  isGenerating: boolean;
  onRefresh: () => void;
}

export default function PredictionsPanel({ predictions, products, onReorder, isGenerating, onRefresh }: PredictionsPanelProps) {
  return (
    <div className="space-y-10 animate-in fade-in zoom-in-95 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Demand Analysis</h2>
          <p className="text-slate-500 mt-1 font-medium italic">Forecasting future SKU requirements using Gemini AI.</p>
        </div>
        <button 
          onClick={onRefresh}
          disabled={isGenerating}
          className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-3 hover:bg-indigo-700 shadow-2xl shadow-indigo-600/30 transition-all disabled:opacity-50 group active:scale-95"
        >
          <Sparkles className={cn("w-5 h-5", isGenerating ? "animate-spin" : "group-hover:animate-pulse")} />
          {isGenerating ? 'Analyzing Patterns...' : 'Initialize Analysis'}
        </button>
      </header>

      {predictions.length === 0 && !isGenerating && (
        <div className="bg-slate-900 rounded-[2.5rem] p-12 text-center shadow-black/20 shadow-2xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-110 transition-transform duration-700" />
          <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-slate-700 shadow-inner">
            <TrendingUp className="w-10 h-10 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <h3 className="font-bold text-2xl text-white mb-4">Neural Engine Standby</h3>
          <p className="text-slate-400 max-w-sm mx-auto leading-relaxed font-medium">
            Deploy the Gemini analysis engine to parse your transaction logs and project downstream demand spikes.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {predictions.map((p, idx) => {
          const product = products.find(prod => prod.id === p.productId);
          const isHighConfidence = p.confidence > 0.8;

          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-xl shadow-slate-200/50 flex flex-col group"
            >
              <div className="p-8 border-b border-slate-50 bg-slate-50/50">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-2xl text-slate-900 tracking-tight">{product?.name || 'Unknown SKU'}</h3>
                    <p className="text-xs text-slate-400 font-black uppercase tracking-widest mt-1">Registry Code: {product?.sku}</p>
                  </div>
                  <div className={cn(
                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm",
                    isHighConfidence ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                  )}>
                    {Math.round(p.confidence * 100)}% Confidence Score
                  </div>
                </div>
              </div>

              <div className="p-8 flex-1 space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-5 bg-slate-900 rounded-3xl text-white shadow-xl shadow-slate-900/10">
                    <div className="flex items-center gap-2 text-slate-500 text-[9px] font-black uppercase tracking-widest mb-2">
                      <ShoppingCart className="w-3.5 h-3.5 text-indigo-400" />
                      Suggested Reorder
                    </div>
                    <p className="text-3xl font-extrabold tracking-tight">{p.suggestedQuantity}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-tighter opacity-70">Calculated Units</p>
                  </div>
                  <div className="p-5 bg-slate-50 border border-slate-100 rounded-3xl group-hover:border-indigo-100 transition-colors">
                    <div className="flex items-center gap-2 text-slate-400 text-[9px] font-black uppercase tracking-widest mb-2">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      Est. Outage Date
                    </div>
                    <p className="text-xl font-bold text-slate-900">{new Date(p.predictedOutageDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    <p className="text-[10px] text-rose-400 font-bold uppercase mt-1 tracking-tighter">Critical Window</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 text-[9px] font-black uppercase tracking-widest mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    AI Intelligence Report
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium italic">
                    "{p.reasoning}"
                  </p>
                </div>
              </div>

              <div className="p-8 pt-0 mt-auto">
                <button 
                  onClick={() => onReorder(p.productId, p.suggestedQuantity)}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 text-sm uppercase tracking-widest"
                >
                  DEPLOY LOGISTICS
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
