'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Bell, Compass, CheckCircle2, Sparkles, X } from 'lucide-react';
import KjitLogo from './KjitLogo';
import ThemeToggle from './ThemeToggle';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  eventId?: string;
  event?: { id: string; name: string; category: string };
}

interface NavbarProps {
  user?: {
    name: string;
    email: string;
    role: string;
    department: string;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      fetch('/api/notifications')
        .then((res) => res.json())
        .then((data) => {
          if (data.notifications) setNotifications(data.notifications);
          if (data.unreadCount !== undefined) setUnreadCount(data.unreadCount);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAsRead = async (id?: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: id, markAll: !id }),
      });

      if (!id) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      } else {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (e) {}
  };

  const roleColors: Record<string, { bg: string; text: string; border: string }> = {
    ADMIN: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    FACULTY: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    MEDIA_HEAD: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    MEDIA_MEMBER: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    DEAN: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    HOD: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    COORDINATOR: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
    SOCIAL_MEDIA_HANDLER: { bg: 'bg-brand-50 dark:bg-brand-400/10', text: 'text-brand-800 dark:text-brand-300', border: 'border-brand-200 dark:border-brand-800' },
  };

  const roleBadge = user ? roleColors[user.role] || { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-300 dark:border-slate-700' } : null;

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'KJ';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Main Navigation Bar */}
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between min-h-[4rem] sm:min-h-[4.75rem] gap-3">
        {/* Left Side: Brand Logo */}
        <Link href={user ? '/dashboard' : '/'} className="flex items-center group shrink-0 py-1">
          <KjitLogo variant="auto" size="header" layout="full" showSubtitle={true} />
        </Link>

        {/* Right Side: Compact User Profile & Controls */}
        <div className="flex items-center gap-3 sm:gap-4 relative">
          {/* Global Theme Control Toggle */}
          <ThemeToggle variant="dropdown" />

          {user ? (
            <>
              {/* Role Badge */}
              {roleBadge && (
                <span
                  className={`hidden md:inline-block text-xs font-medium px-2.5 py-1 rounded-full border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}
                >
                  {user.role.replace('_', ' ')}
                </span>
              )}

              {/* Notification Bell & Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="relative p-2.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors duration-200"
                  title="System Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 px-1 min-w-4 h-4 bg-clay-500 text-white font-semibold text-[10px] rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* NOTIFICATIONS DROPDOWN MENU */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg z-50 overflow-hidden text-xs">
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-brand-700 dark:text-brand-300" />
                        <span>System Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-clay-100 dark:bg-clay-900/40 text-clay-800 dark:text-clay-300 font-medium px-2 py-0.5 rounded-full text-xs">
                            {unreadCount} new
                          </span>
                        )}
                      </div>

                      {unreadCount > 0 && (
                        <button
                          onClick={() => handleMarkAsRead()}
                          className="text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 font-medium">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => {
                              handleMarkAsRead(n.id);
                              if (user.role === 'SOCIAL_MEDIA_HANDLER') {
                                router.push('/dashboard/social-media');
                              } else {
                                router.push('/dashboard');
                              }
                              setShowNotifDropdown(false);
                            }}
                            className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer space-y-1 ${
                              !n.isRead ? 'bg-clay-50 dark:bg-clay-950/30' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white text-xs">
                              <span className="line-clamp-1">{n.title}</span>
                              {!n.isRead && (
                                <span className="w-2 h-2 rounded-full bg-clay-500 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                              {n.message}
                            </p>
                            <div className="text-xs text-slate-400 pt-0.5">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 text-center border-t border-slate-200 dark:border-slate-800">
                      <button
                        onClick={() => setShowNotifDropdown(false)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white dark:text-slate-400"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

              {/* User Account / Profile Link */}
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                title="View Profile & Security Settings"
              >
                <div className="w-9 h-9 rounded-full bg-brand-600 dark:bg-brand-500 text-white flex items-center justify-center font-semibold text-sm shrink-0">
                  {initials}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight group-hover:text-brand-700 dark:group-hover:text-brand-300">{user.name}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{user.department}</span>
                </div>
              </Link>

              {/* Sign Out Button */}
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 bg-transparent hover:bg-red-50 dark:hover:bg-red-950/30 px-3 rounded-xl transition-colors duration-200 border border-slate-200 dark:border-slate-700"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-700 dark:hover:text-brand-300 transition-colors px-3 py-1.5"
              >
                <Compass className="w-4 h-4 text-brand-700 dark:text-brand-300" />
                Explore Platform
              </Link>
              <Link
                href="/login"
                className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white px-4 py-2.5 rounded-xl transition-colors duration-200"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
