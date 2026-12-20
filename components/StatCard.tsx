'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  icon: LucideIcon;
  colorVariant?: 'navy' | 'gold' | 'emerald' | 'purple' | 'amber';
  delay?: number;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  colorVariant = 'navy',
}: StatCardProps) {
  // Variant names are kept for compatibility; each maps to a calm tint.
  const variantStyles = {
    navy: 'bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300',
    gold: 'bg-clay-50 dark:bg-clay-950/30 text-clay-700 dark:text-clay-300',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
    purple: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300',
    amber: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
  };
  const iconStyle = variantStyles[colorVariant] || variantStyles.navy;

  return (
    <div className="rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400 block">
            {title}
          </span>
          <div className="mt-1 text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {value}
          </div>
        </div>

        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <p className="mt-3 text-xs sm:text-sm leading-snug text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
  );
}
