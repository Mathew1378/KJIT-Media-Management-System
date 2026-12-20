'use client';

import React, { useState } from 'react';
import { ExternalLink, Copy, Check, HardDrive, ShieldCheck, Folder } from 'lucide-react';

interface GoogleDriveCardProps {
  driveFolderLink?: string | null;
  eventName?: string;
  addedBy?: string;
  date?: string;
  status?: string;
}

export default function GoogleDriveCard({
  driveFolderLink,
  eventName = 'Event Media Folder',
  addedBy = 'Media Operations Team',
  date = 'Current Academic Year',
  status = 'Active & Synced',
}: GoogleDriveCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!driveFolderLink) return;
    navigator.clipboard.writeText(driveFolderLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
            <Folder className="w-5 h-5" />
          </span>

          <div className="space-y-3 min-w-0">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5" />
                Google Drive repository
              </p>
              <h3 className="font-serif text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5 break-words">
                {eventName}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                All raw high-resolution event photographs, geotagged press images, and final edited reels are securely archived in the official Kristu Jayanti Google Drive cloud infrastructure.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Folder</span>
                <span className="font-mono text-slate-700 dark:text-slate-300 break-all">KJIT/{eventName.replace(/[^a-zA-Z0-9]/g, '_')}</span>
              </span>
              <span className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Added by</span>
                <span className="text-slate-700 dark:text-slate-300">{addedBy}</span>
              </span>
              <span className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-800 dark:text-emerald-300 font-medium">{status}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-stretch gap-2.5 w-full md:w-auto shrink-0">
          {driveFolderLink ? (
            <>
              <a
                href={driveFolderLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm transition-colors duration-200"
              >
                <span>Open Google Drive</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm transition-colors duration-200"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300">Link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>Copy folder link</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-600 px-4 py-3 rounded-xl text-center">
              <span className="text-sm text-slate-600 dark:text-slate-300 block font-medium">Drive link pending</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">It will be created when media is uploaded</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
