import React from 'react';

const STATUS_CLASSES: Record<string, string> = {
  approved: 'bg-[#DCFCE7] text-[#14532D] border-emerald-200',
  active: 'bg-[#DCFCE7] text-[#14532D] border-emerald-200',
  Available: 'bg-[#DCFCE7] text-[#14532D] border-emerald-200',
  Completed: 'bg-emerald-600 text-white border-emerald-600',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Requested: 'bg-sky-50 text-sky-800 border-sky-200',
  Accepted: 'bg-sky-100 text-sky-900 border-sky-200',
  Scheduled: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Picked Up': 'bg-purple-50 text-purple-800 border-purple-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  inactive: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const StatusBadge: React.FC<{ label: string; className?: string }> = ({
  label,
  className = '',
}) => {
  const style =
    STATUS_CLASSES[label] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style} ${className}`}
    >
      {label}
    </span>
  );
};
