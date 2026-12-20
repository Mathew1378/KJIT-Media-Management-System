'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, ArrowRight, Clock, Image as ImageIcon } from 'lucide-react';
import StatusBadge from './StatusBadge';

export interface EventCardProps {
  id: string;
  name: string;
  category: string;
  startDate: string;
  endDate?: string | null;
  venue: string;
  status: string;
  mediaTeamHead?: string | null;
  thumbnailUrl?: string | null;
  mediaDeadline?: string | null;
}

export default function EventCard({
  id,
  name,
  category,
  startDate,
  venue,
  status,
  mediaTeamHead,
  thumbnailUrl,
  mediaDeadline,
}: EventCardProps) {
  const formattedDate = new Date(startDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 transition-colors duration-200 overflow-hidden flex flex-col justify-between">
      <div>
        {/* Cover */}
        <div className="relative h-36 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-slate-500 bg-[radial-gradient(#93A39D_1px,transparent_1px)] [background-size:18px_18px] bg-slate-50 dark:bg-slate-800/60">
              <ImageIcon className="w-7 h-7 stroke-[1.5]" />
              <span className="text-xs">No cover image yet</span>
            </div>
          )}

          <div className="absolute top-3 left-3 z-10">
            <span className="text-xs font-medium bg-white/95 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-full border border-slate-200/80 dark:border-slate-700">
              {category}
            </span>
          </div>

          <div className="absolute top-3 right-3 z-10">
            <StatusBadge status={status} size="sm" />
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors leading-snug line-clamp-2">
            {name}
          </h3>

          <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              <span className="truncate">{venue}</span>
            </div>
            {mediaTeamHead && (
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                <span className="truncate">Media head: {mediaTeamHead}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        {mediaDeadline ? (
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
            <Clock className="w-3.5 h-3.5" />
            Due {new Date(mediaDeadline).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
          </div>
        ) : (
          <div className="text-xs text-slate-400 dark:text-slate-500">Archived event</div>
        )}

        <Link
          href={`/dashboard/events/${id}`}
          className="inline-flex items-center gap-1 min-h-[40px] text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline after:absolute after:inset-0"
        >
          <span>Open</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
