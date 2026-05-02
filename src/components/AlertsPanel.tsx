/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { InventoryAlert } from '../types';
import { AlertTriangle, Clock, CheckCircle2, ShieldAlert } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';

interface AlertsPanelProps {
  alerts: InventoryAlert[];
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}

export default function AlertsPanel({ alerts, onMarkRead, onDismiss }: AlertsPanelProps) {
  const unreadCount = alerts.filter(a => a.status === 'unread').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Alert Center</h2>
        <p className="text-slate-500 mt-1 font-medium italic">
          You have {unreadCount} critical notification{unreadCount !== 1 ? 's' : ''} in the feed.
        </p>
      </header>

      <div className="space-y-4">
        {alerts.length === 0 && (
          <div className="bg-white p-16 rounded-3xl border-2 border-slate-100 text-center border-dashed">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="font-bold text-xl text-slate-900">No Security Risks</h3>
            <p className="text-slate-400 mt-2">All warehouse protocols are within optimal parameters.</p>
          </div>
        )}

        {alerts.map((alert, idx) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={cn(
              "bg-white p-6 rounded-3xl border flex gap-6 group transition-all duration-300 shadow-sm hover:shadow-md",
              alert.status === 'unread' ? "border-indigo-500 bg-indigo-50/10" : "border-slate-200"
            )}
          >
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner",
              alert.type === 'out_of_stock' ? "bg-rose-50 text-rose-500" : 
              alert.type === 'low_stock' ? "bg-amber-50 text-amber-500" :
              "bg-indigo-50 text-indigo-500"
            )}>
              {alert.type === 'out_of_stock' ? <ShieldAlert className="w-7 h-7" /> :
               alert.type === 'low_stock' ? <AlertTriangle className="w-7 h-7" /> :
               <Clock className="w-7 h-7" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {alert.type === 'out_of_stock' ? 'Fatal Outage' : 
                   alert.type === 'low_stock' ? 'Critical Warning' : 'Prediction Spike'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono italic">{formatDate(alert.timestamp)}</span>
              </div>
              <h3 className="font-bold text-xl text-slate-900 mb-1">{alert.productName}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{alert.message}</p>
              
              <div className="flex items-center gap-6 mt-5 pt-4 border-t border-slate-50 opacity-0 group-hover:opacity-100 transition-all duration-300">
                {alert.status === 'unread' && (
                  <button 
                    onClick={() => onMarkRead(alert.id)}
                    className="text-xs font-black text-indigo-600 hover:text-indigo-700 tracking-wider uppercase flex items-center gap-1.5"
                  >
                    Mark Secure
                  </button>
                )}
                <button 
                  onClick={() => onDismiss(alert.id)}
                  className="text-xs font-black text-slate-400 hover:text-rose-500 tracking-wider uppercase"
                >
                  Archive
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
