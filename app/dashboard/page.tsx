'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  FileCheck,
  CheckCircle2,
  Clock,
  PlusCircle,
  UploadCloud,
  FileSpreadsheet,
  ArrowRight,
  Users,
  MapPin,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';

interface EventItem {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  venue: string;
  status: string;
  createdBy: { name: string; email: string };
  assignments: any[];
  mediaAssets: any[];
  approvalSteps: any[];
}

export default function DashboardOverview() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        if (data.permissions) setPermissions(data.permissions);
      });

    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (data.events) setEvents(data.events);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const totalEvents = events.length;
  const pendingApprovals = events.filter((e) =>
    ['REEL_SUBMITTED', 'DEAN_APPROVED', 'HOD_APPROVED', 'AWAITING_DEAN', 'AWAITING_HOD', 'AWAITING_COORDINATOR'].includes(e.status)
  ).length;
  const inProgress = events.filter((e) =>
    ['REGISTERED', 'ASSIGNED', 'MEDIA_UPLOADED', 'MEDIA_ASSIGNED', 'EDITING'].includes(e.status)
  ).length;
  const publishedEvents = events.filter((e) => ['PUBLISHED', 'APPROVED', 'COMPLETED'].includes(e.status)).length;

  const isPermitted = (code: string) => permissions.includes(code);

  if (user?.role === 'SOCIAL_MEDIA_HANDLER') {
    const SocialMediaDashboardPage = require('./social-media/page').default;
    return <SocialMediaDashboardPage />;
  }

  const quickActions = [
    { show: isPermitted('events:create'), href: '/dashboard/events/new', icon: PlusCircle, title: 'Register new event', text: 'A guided 6-step form' },
    { show: isPermitted('assignments:manage'), href: '/dashboard/assignments', icon: Users, title: 'Coverage assignments', text: 'Assign media team members & Editor' },
    { show: isPermitted('media:upload'), href: '/dashboard/uploads', icon: UploadCloud, title: 'Upload media', text: 'Geotagged photos, raw press & reels' },
    { show: isPermitted('approvals:view'), href: '/dashboard/approvals', icon: FileCheck, title: 'Approvals', text: 'Dean / HOD / Coordinator review' },
    { show: isPermitted('reports:generate') && user?.role !== 'ADMIN', href: '/dashboard/reports', icon: FileSpreadsheet, title: 'Report generator', text: '8 official formats, PDF & Word export' },
  ].filter((a) => a.show);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50">
            Welcome back, {user?.name || 'Faculty'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
            {user?.department || 'School of Computer Science & Technology'} • Kristu Jayanti Institute of Technology
          </p>
        </div>
        <span className="self-start md:self-auto text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
          Academic year 2026-2027
        </span>
      </div>

      {/* WHAT TO DO NEXT */}
      {quickActions.length > 0 && (
        <section aria-labelledby="quick-heading" className="space-y-3">
          <h2 id="quick-heading" className="font-sans text-sm font-semibold text-slate-900 dark:text-slate-100">
            What would you like to do?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {quickActions.map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.href}
                  href={a.href}
                  className="group flex items-center gap-4 min-h-[76px] bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  <span className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                      {a.title}
                    </span>
                    <span className="block text-sm text-slate-500 dark:text-slate-400 mt-0.5">{a.text}</span>
                  </span>
                  <ArrowRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-brand-600 dark:group-hover:text-brand-300 group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* AT A GLANCE */}
      <section aria-labelledby="glance-heading" className="space-y-3">
        <h2 id="glance-heading" className="font-sans text-sm font-semibold text-slate-900 dark:text-slate-100">
          At a glance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Total events"
            value={loading ? '…' : totalEvents}
            subtitle={`${Math.max(0, totalEvents - publishedEvents)} active or upcoming`}
            icon={CalendarDays}
            colorVariant="navy"
          />
          <StatCard
            title="Media in progress"
            value={loading ? '…' : inProgress}
            subtitle={`${inProgress} active media team tasks`}
            icon={UploadCloud}
            colorVariant="amber"
          />
          <StatCard
            title="Approvals"
            value={loading ? '…' : pendingApprovals}
            subtitle="Waiting on Dean / HOD / Coordinator"
            icon={Clock}
            colorVariant="gold"
          />
          <StatCard
            title="Completed"
            value={loading ? '…' : publishedEvents}
            subtitle="Archived in the academic repository"
            icon={CheckCircle2}
            colorVariant="emerald"
          />
        </div>
      </section>

      {/* EVENTS */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">Department events</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Venue, organizer and where each event is in the workflow</p>
          </div>
          <Link
            href="/dashboard/calendar"
            className="shrink-0 inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-400/10 transition-colors px-3 rounded-xl border border-slate-200 dark:border-slate-700"
          >
            <CalendarDays className="w-4 h-4" /> <span className="hidden sm:inline">View calendar</span><span className="sm:hidden">Calendar</span>
          </Link>
        </div>

        {loading ? (
          <div className="p-5 space-y-3" aria-busy="true" aria-label="Loading events">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-4 animate-pulse">
                <div className="h-4 flex-1 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800 hidden sm:block" />
                <div className="h-6 w-28 rounded-full bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-[radial-gradient(#93A39D_1px,transparent_1px)] [background-size:20px_20px] [background-color:transparent]">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-400/10 flex items-center justify-center mx-auto text-brand-700 dark:text-brand-300">
              <CalendarDays className="w-7 h-7" />
            </div>
            <p className="text-base font-medium text-slate-800 dark:text-slate-200">No events yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Events you register will appear here.</p>
            {isPermitted('events:create') && (
              <Link
                href="/dashboard/events/new"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 text-sm font-semibold rounded-xl transition-colors duration-200"
              >
                <PlusCircle className="w-4 h-4" /> Register your first event
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Phones: stacked rows */}
            <ul className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {events.map((evt) => (
                <li key={evt.id}>
                  <Link
                    href={`/dashboard/events/${evt.id}`}
                    className="block p-4 space-y-2.5 active:bg-slate-50 dark:active:bg-slate-800/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">{evt.name}</span>
                      <ArrowRight className="w-4 h-4 mt-1 text-slate-300 dark:text-slate-600 shrink-0" />
                    </div>
                    <StatusBadge status={evt.status} size="sm" />
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-slate-400" />
                        {new Date(evt.dateTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {evt.category} • {evt.mediaAssets?.length || 0} assets • {evt.createdBy?.name}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Laptops: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium sticky top-0">
                  <tr>
                    <th className="px-5 py-3 font-medium">Event</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Date &amp; venue</th>
                    <th className="px-5 py-3 font-medium">Organizer</th>
                    <th className="px-5 py-3 font-medium">Media</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {events.map((evt) => (
                    <tr key={evt.id} className="even:bg-slate-50/50 dark:even:bg-slate-800/20 hover:bg-brand-50/50 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-slate-100 max-w-xs">
                        <Link href={`/dashboard/events/${evt.id}`} className="hover:text-brand-700 dark:hover:text-brand-300">
                          {evt.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700">
                          {evt.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-400">
                        <div className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                          {new Date(evt.dateTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{evt.venue}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{evt.createdBy?.name}</td>
                      <td className="px-5 py-4">
                        <span className="text-slate-700 dark:text-slate-300 tabular-nums">{evt.mediaAssets?.length || 0} assets</span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={evt.status} size="sm" />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/dashboard/events/${evt.id}`}
                          className="inline-flex items-center min-h-[40px] text-sm font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-400/10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
