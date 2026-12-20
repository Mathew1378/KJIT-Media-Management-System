'use client';

import React from 'react';
import {
  Clock,
  ClipboardList,
  Users,
  UploadCloud,
  Film,
  Hourglass,
  CheckCircle2,
  Send,
  RotateCcw,
  AlertTriangle,
  Circle,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

type Tone = { bg: string; text: string; border: string };

const TONES: Record<string, Tone> = {
  warning: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-800 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  info: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-800 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
  brand: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
  waiting: { bg: 'bg-clay-50 dark:bg-clay-950/30', text: 'text-clay-800 dark:text-clay-300', border: 'border-clay-200 dark:border-clay-800' },
  success: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-800 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  danger: { bg: 'bg-red-50 dark:bg-red-950/40', text: 'text-red-800 dark:text-red-300', border: 'border-red-200 dark:border-red-800' },
  solid: { bg: 'bg-brand-600 dark:bg-brand-400', text: 'text-white dark:text-slate-950', border: 'border-brand-600 dark:border-brand-400' },
  neutral: { bg: 'bg-slate-50 dark:bg-slate-800/60', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700' },
};

export default function StatusBadge({ status, size = 'md', className = '' }: StatusBadgeProps) {
  const normalized = (status || '').toUpperCase().replace(/ /g, '_');

  // Plain-language labels; colour + icon + text so status never relies on colour alone.
  const configMap: Record<string, { label: string; tone: string; icon: React.ComponentType<{ className?: string }> }> = {
    PENDING: { label: 'Pending', tone: 'warning', icon: Clock },
    REGISTERED: { label: 'Registered', tone: 'info', icon: ClipboardList },
    MEDIA_ASSIGNED: { label: 'Crew assigned', tone: 'info', icon: Users },
    MEDIA_UPLOADED: { label: 'Media uploaded', tone: 'brand', icon: UploadCloud },
    EDITING: { label: 'Editing reel', tone: 'brand', icon: Film },
    AWAITING_DEAN: { label: 'Waiting on Dean', tone: 'waiting', icon: Hourglass },
    AWAITING_HOD: { label: 'Waiting on HOD', tone: 'waiting', icon: Hourglass },
    AWAITING_COORDINATOR: { label: 'Waiting on Coordinator', tone: 'waiting', icon: Hourglass },
    APPROVED: { label: 'Approved', tone: 'success', icon: CheckCircle2 },
    COMPLETED: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
    PUBLISHED: { label: 'Published', tone: 'solid', icon: Send },
    CHANGES_REQUESTED: { label: 'Changes requested', tone: 'danger', icon: RotateCcw },
    OVERDUE: { label: 'Overdue', tone: 'danger', icon: AlertTriangle },
  };

  const cfg = configMap[normalized];
  const tone = TONES[cfg ? cfg.tone : 'neutral'];
  const label = cfg ? cfg.label : (status || '').replace(/_/g, ' ');
  const Icon = cfg ? cfg.icon : Circle;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1 gap-1.5',
  };
  const iconSize = size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium whitespace-nowrap ${tone.bg} ${tone.text} ${tone.border} ${sizeClasses[size]} ${className}`}
    >
      <Icon className={`${iconSize} shrink-0`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
