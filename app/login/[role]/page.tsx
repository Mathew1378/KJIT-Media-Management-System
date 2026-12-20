'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, Key, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import KjitLogo from '@/components/KjitLogo';
import Navbar from '@/components/Navbar';

interface RoleConfig {
  name: string;
  roleKey: string;
  badge: string;
  badgeColor: string;
  demoEmail: string;
  demoPass: string;
  description: string;
}

const ROLE_CONFIGS: Record<string, RoleConfig> = {
  admin: {
    name: 'Administrator Portal',
    roleKey: 'ADMIN',
    badge: 'System Control',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'admin@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'System provisioning, active user directory, and audit log inspection.',
  },
  faculty: {
    name: 'Faculty Portal',
    roleKey: 'FACULTY',
    badge: 'Event Registration',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'faculty@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Register academic events, track media deadlines, and generate official reports.',
  },
  'media-head': {
    name: 'Media Team Head Portal',
    roleKey: 'MEDIA_HEAD',
    badge: 'Media Operations',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'mediahead@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Assign media coverage personnel, designate event Editor, and manage Drive uploads.',
  },
  'media-member': {
    name: 'Media Team Member Portal',
    roleKey: 'MEDIA_MEMBER',
    badge: 'Field Coverage',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'mediamember@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Access assigned coverage tasks, upload geotagged photos, raw images, and video footage.',
  },
  dean: {
    name: 'Dean Approval Portal',
    roleKey: 'DEAN',
    badge: 'Approval Stage 1',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'dean@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Stage 1 review of final compiled event reels and department media publications.',
  },
  hod: {
    name: 'Head of Department (HOD) Portal',
    roleKey: 'HOD',
    badge: 'Approval Stage 2',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'hod@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Stage 2 review of department event media and academic compliance.',
  },
  coordinator: {
    name: 'Program Coordinator Portal',
    roleKey: 'COORDINATOR',
    badge: 'Final Publishing',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'coordinator@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Final stage approval for publishing event reels to institutional archives.',
  },
  'social-media-handler': {
    name: 'Social Media Handler Portal',
    roleKey: 'SOCIAL_MEDIA_HANDLER',
    badge: 'Social Media Desk',
    badgeColor: 'bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    demoEmail: 'socialmedia@kristujayanti.edu.in',
    demoPass: 'password123',
    description: 'Access fully approved department reels, generate AI captions, and publish to Instagram & LinkedIn.',
  },
};

export default function RoleLoginPage({ params }: { params: { role: string } }) {
  const router = useRouter();
  const roleSlug = params.role.toLowerCase();
  const config = ROLE_CONFIGS[roleSlug] || ROLE_CONFIGS['faculty'];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: config.roleKey }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError('Connection error');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-brand-200 selection:text-brand-800 transition-colors">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:min-h-[560px]">
          {/* Brand panel (laptop only) */}
          <div className="hidden lg:flex lg:col-span-5 bg-brand-700 dark:bg-slate-950 p-9 text-white flex-col justify-between relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:26px_26px] opacity-[0.08] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
            />
            <div className="relative z-10 space-y-8">
              <KjitLogo variant="light" size="login" layout="full" showSubtitle={true} />

              <div className="space-y-3">
                <span className="text-sm font-medium text-brand-200 block">Official institutional portal</span>
                <h2 className="font-serif text-2xl font-semibold text-white leading-snug">
                  Kristu Jayanti Institute of Technology
                </h2>
                <p className="text-sm text-brand-100/90 leading-relaxed">
                  Private Media Management &amp; Accreditation System for Departmental Operations, Event Documentation, and Academic Approvals.
                </p>
              </div>
            </div>

            <div className="relative z-10 pt-6 border-t border-white/15 space-y-2.5 text-sm text-brand-100/90">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-300 shrink-0" />
                <span>NAAC A++ Accredited • UGC Autonomous</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-300 shrink-0" />
                <span>Google Drive API v3 Encrypted Archival</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white dark:bg-slate-900">
            <div className="space-y-7">
              <div className="space-y-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 min-h-[40px] -ml-1 px-1 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All roles</span>
                </Link>

                <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full border ${config.badgeColor}`}>
                  {config.badge}
                </span>

                <h1 className="font-serif text-3xl font-semibold text-slate-900 dark:text-slate-50">
                  {config.name}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {config.description}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm rounded-xl p-3.5 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Institutional email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-600 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:outline-none transition-colors"
                      placeholder="name@kristujayanti.edu.in"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-600 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:outline-none transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <label className="flex items-center gap-2.5 min-h-[40px] text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-600 dark:focus:ring-brand-400"
                    />
                    <span>Remember this session</span>
                  </label>
                  <a href="#" onClick={(e) => { e.preventDefault(); alert('Please contact the Kristu Jayanti Institute of Technology Administrator to reset password.'); }} className="text-brand-700 dark:text-brand-300 hover:underline font-medium">
                    Forgot password?
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
                >
                  {loading ? 'Signing you in…' : 'Sign in'}
                </button>
              </form>
            </div>

            <div className="pt-6 mt-8 text-center border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Protected by Kristu Jayanti Institute of Technology RBAC &amp; Security Policies
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center py-5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        Kristu Jayanti University • Kristu Jayanti Institute of Technology • Media Management Platform
      </footer>
    </div>
  );
}
