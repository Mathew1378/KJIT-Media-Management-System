'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Shield,
  GraduationCap,
  Clapperboard,
  Camera,
  Landmark,
  BadgeCheck,
  ClipboardCheck,
  Share2,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

interface RoleCard {
  title: string;
  roleKey: string;
  route: string;
  desc: string;
  badge: string;
  badgeColor: string;
}

const ROLES: RoleCard[] = [
  {
    title: 'Administrator',
    roleKey: 'ADMIN',
    route: '/login/admin',
    desc: 'System provisioning, active user directory management, RBAC configuration, and audit logs.',
    badge: 'System Control',
    badgeColor: 'bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  {
    title: 'Faculty / Teacher',
    roleKey: 'FACULTY',
    route: '/login/faculty',
    desc: 'Register academic events, upload dignitary details, track media deadlines, and generate official reports.',
    badge: 'Event Registration',
    badgeColor: 'bg-blue-50 dark:bg-blue-950/40 text-brand-700 dark:text-brand-300 border-blue-200 dark:border-blue-800',
  },
  {
    title: 'Media Team Head',
    roleKey: 'MEDIA_HEAD',
    route: '/login/media-head',
    desc: 'Oversee department media calendar, assign field personnel, designate Editor, and manage Drive folders.',
    badge: 'Media Operations',
    badgeColor: 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  {
    title: 'Media Team Member',
    roleKey: 'MEDIA_MEMBER',
    route: '/login/media-member',
    desc: 'Access assigned coverage tasks, upload geotagged photos, raw press images, and compiled video reels.',
    badge: 'Field Coverage',
    badgeColor: 'bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  },
  {
    title: 'Dean',
    roleKey: 'DEAN',
    route: '/login/dean',
    desc: 'Review compiled event media reels, validate department publications, and authorize publishing.',
    badge: 'Approval Authority',
    badgeColor: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  },
  {
    title: 'Head of Department (HOD)',
    roleKey: 'HOD',
    route: '/login/hod',
    desc: 'Departmental review of event media assets, documentation accuracy, and academic compliance.',
    badge: 'Approval Authority',
    badgeColor: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
  },
  {
    title: 'Programme Coordinator',
    roleKey: 'COORDINATOR',
    route: '/login/coordinator',
    desc: 'Independent approval for publishing event reels and archiving academic documentation.',
    badge: 'Approval Authority',
    badgeColor: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  {
    title: 'Social Media Handler',
    roleKey: 'SOCIAL_MEDIA_HANDLER',
    route: '/login/social-media-handler',
    desc: 'Access fully approved department reels, generate AI captions, and publish to Instagram and LinkedIn.',
    badge: 'Social Media Desk',
    badgeColor: 'bg-pink-50 dark:bg-pink-950/40 text-pink-900 dark:text-pink-300 border-pink-200 dark:border-pink-800',
  },
];

const ROLE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  ADMIN: Shield,
  FACULTY: GraduationCap,
  MEDIA_HEAD: Clapperboard,
  MEDIA_MEMBER: Camera,
  DEAN: Landmark,
  HOD: BadgeCheck,
  COORDINATOR: ClipboardCheck,
  SOCIAL_MEDIA_HANDLER: Share2,
};

const GROUPS: { title: string; hint: string; keys: string[] }[] = [
  { title: 'Event team', hint: 'Register events and capture the media', keys: ['ADMIN', 'FACULTY', 'MEDIA_HEAD', 'MEDIA_MEMBER'] },
  { title: 'Approval chain', hint: 'Reviewed in this order', keys: ['DEAN', 'HOD', 'COORDINATOR'] },
  { title: 'Publishing', hint: 'Share approved reels', keys: ['SOCIAL_MEDIA_HANDLER'] },
];

const STAGE: Record<string, number> = { DEAN: 1, HOD: 2, COORDINATOR: 3 };

export default function CommonLoginPage() {
  let delayIdx = 0;
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-brand-200 selection:text-brand-800 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50">
            Sign in
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Choose your role to open your own workspace.
          </p>
        </div>

        {GROUPS.map((group) => (
          <section key={group.title} aria-labelledby={`group-${group.title}`} className="space-y-4">
            <div>
              <h2 id={`group-${group.title}`} className="font-sans text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{group.hint}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {ROLES.filter((r) => group.keys.includes(r.roleKey)).map((role) => {
                const Icon = ROLE_ICONS[role.roleKey] || Shield;
                const stage = STAGE[role.roleKey];
                const idx = delayIdx++;
                return (
                  <motion.div
                    key={role.roleKey}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.04 * idx, ease: 'easeOut' }}
                  >
                    <Link
                      href={role.route}
                      className="group flex h-full items-start gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
                    >
                      <span className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300">
                        <Icon className="w-5 h-5" />
                      </span>

                      <span className="flex-1 min-w-0 space-y-1">
                        <span className="flex items-center gap-2">
                          <span className="text-base font-semibold text-slate-900 dark:text-slate-100">{role.title}</span>
                          {stage && (
                            <span className="text-xs font-medium text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-400/10 rounded-full px-2 py-0.5">
                              Stage {stage}
                            </span>
                          )}
                        </span>
                        <span className="block text-sm leading-relaxed text-slate-600 dark:text-slate-400">{role.desc}</span>
                      </span>

                      <ArrowRight className="w-5 h-5 mt-0.5 shrink-0 text-slate-300 dark:text-slate-600 group-hover:text-brand-600 dark:group-hover:text-brand-300 group-hover:translate-x-0.5 transition-all duration-200" />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      <footer className="text-center py-5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        Kristu Jayanti University • Kristu Jayanti Institute of Technology • Media Management System
      </footer>
    </div>
  );
}
