'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HardDrive } from 'lucide-react';
import { getNavItems } from './navItems';

interface SidebarProps {
  userRole?: string;
  permissions?: string[];
}

export default function Sidebar({ userRole = 'FACULTY', permissions = [] }: SidebarProps) {
  const pathname = usePathname();
  const navItems = getNavItems(userRole, permissions);

  return (
    <aside className="hidden lg:flex w-64 shrink-0 self-stretch flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4">
      <div className="space-y-6">
        {/* Workspace */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">Media workspace</p>
          <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
            Kristu Jayanti Institute of Technology
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 dark:bg-brand-400/10 border border-brand-200 dark:border-brand-800 px-2.5 py-0.5 text-xs font-medium text-brand-800 dark:text-brand-300">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            {userRole.replace('_', ' ')}
          </span>
        </div>

        {/* Navigation */}
        <nav aria-label="Main" className="space-y-0.5">
          <p className="px-3 pb-1 text-xs font-medium text-slate-400 dark:text-slate-500">Menu</p>
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors duration-200 ${
                    isActive
                      ? 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-600 dark:bg-brand-400"
                    />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
        </nav>
      </div>

      {/* Drive status */}
      <div className="pt-4 mt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <HardDrive className="w-4 h-4 text-brand-600 dark:text-brand-300" />
              Drive storage
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Synced to the official Kristu Jayanti Institute of Technology Google Drive folder.
          </p>
        </div>
      </div>
    </aside>
  );
}
