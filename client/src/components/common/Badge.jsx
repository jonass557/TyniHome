import React from 'react';
import { cn } from '../../lib/utils';

export function StatusBadge({ status }) {
  const statusStyles = {
    'New Request': 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10',
    'Request Viewed': 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/10',
    'Customer Contacted': 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/10',
    'Awaiting Payment': 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10',
    'Deposit Received': 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-600/10 font-semibold',
    'Fully Paid': 'bg-green-100 text-green-900 border-green-300 ring-green-600/20 font-bold',
    'Preparing Order': 'bg-cyan-50 text-cyan-700 border-cyan-200 ring-cyan-500/10',
    'Shipped': 'bg-teal-50 text-teal-700 border-teal-200 ring-teal-500/10',
    'Delivered': 'bg-emerald-100 text-emerald-900 border-emerald-300 ring-emerald-500/20',
    'Cancelled': 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10',
  };

  const currentStyle = statusStyles[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ring-1 ring-inset',
        currentStyle
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {status}
    </span>
  );
}

export function AvailabilityBadge({ status }) {
  const map = {
    in_stock: { label: 'Ready to Ship', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    built_to_order: { label: 'Built to Order', style: 'bg-teal-50 text-teal-800 border-teal-200' },
    pre_order: { label: 'Pre-Order', style: 'bg-amber-50 text-amber-700 border-amber-200' },
    out_of_stock: { label: 'Reserved', style: 'bg-rose-50 text-rose-700 border-rose-200' },
  };

  const item = map[status] || { label: status, style: 'bg-slate-100 text-slate-700 border-slate-200' };

  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border', item.style)}>
      {item.label}
    </span>
  );
}
