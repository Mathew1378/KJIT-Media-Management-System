'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { getNavItems } from './navItems';

interface MobileNavProps {
  userRole?: string;
  permissions?: string[];
}

// Which destinations earn a spot on the bar first (everything else goes under "More").
const PRIORITY = [
  '/dashboard',
  '/dashboard/admin/users',
  '/dashboard/events/new',
  '/dashboard/approvals',
  '/dashboard/uploads',
  '/dashboard/assignments',
  '/dashboard/social-media',
  '/dashboard/calendar',
  '/dashboard/reports',
  '/dashboard/admin/audit-logs',
  '/dashboard/directory',
];

export default function MobileNav({ userRole = 'FACULTY', permissions = [] }: MobileNavProps) {
  const pathname = usePathname();
  const visible = getNavItems(userRole, permissions)
    .filter((item) => item.show)
    .sort((a, b) => PRIORITY.indexOf(a.href) - PRIORITY.indexOf(b.href));

  const primary = visible.length > 5 ? visible.slice(0, 4) : visible;
  const more = visible.length > 5 ? visible.slice(4) : [];
  const moreActive = more.some((item) => item.href === pathname);

  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-stretch">
        {primary.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <li key={item.href} className="flex-1 min-w-0">
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 text-xs transition-colors duration-200 ${
                  isActive
                    ? 'text-brand-700 dark:text-brand-300 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 font-medium'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors duration-200 ${
                    isActive ? 'bg-brand-100 dark:bg-brand-400/15' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="truncate max-w-full">{item.short}</span>
              </Link>
            </li>
          );
        })}

        {more.length > 0 && (
          <li className="flex-1 min-w-0 relative">
            {/* key resets the sheet (closes it) whenever the page changes */}
            <details key={pathname} className="group">
              <summary
                className={`list-none [&::-webkit-details-marker]:hidden cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[60px] px-1 text-xs ${
                  moreActive
                    ? 'text-brand-700 dark:text-brand-300 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 font-medium'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-12 h-7 rounded-full ${
                    moreActive ? 'bg-brand-100 dark:bg-brand-400/15' : ''
                  }`}
                >
                  <Menu className="w-5 h-5" />
                </span>
                <span>More</span>
              </summary>
              <div className="absolute bottom-full right-2 mb-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-1.5">
                {more.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-3 px-3 min-h-[48px] rounded-xl text-sm ${
                        isActive
                          ? 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-200 font-medium active:bg-slate-100 dark:active:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0 text-slate-400 dark:text-slate-500" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </details>
          </li>
        )}
      </ul>
    </nav>
  );
}
