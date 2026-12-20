'use client';

export const dynamic = 'force-dynamic';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  User,
  Mail,
  Building2,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import KjitLogo from '@/components/KjitLogo';

interface TokenUser {
  email: string;
  name: string;
  role: string;
  department?: string;
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenUser, setTokenUser] = useState<TokenUser | null>(null);
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setVerifying(false);
      setTokenValid(false);
      setTokenError('Password reset token is missing from the link. Please check your email or contact your administrator.');
      return;
    }

    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.valid) {
          setTokenValid(true);
          setTokenUser({
            name: data.name,
            email: data.email,
            role: data.role,
            department: data.department,
          });
        } else {
          setTokenValid(false);
          setTokenError(data.error || 'This password reset link is invalid or has expired.');
        }
        setVerifying(false);
      })
      .catch(() => {
        setTokenValid(false);
        setTokenError('Unable to connect to the authentication server to verify this link.');
        setVerifying(false);
      });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match. Please re-enter.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to update password.');
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      setSubmitting(false);
    } catch (err) {
      setFormError('A network error occurred while updating your password. Please try again.');
      setSubmitting(false);
    }
  };

  const getRoleLoginRoute = (role?: string) => {
    if (!role) return '/login';
    const slugMap: Record<string, string> = {
      ADMIN: 'admin',
      FACULTY: 'faculty',
      MEDIA_HEAD: 'media-head',
      MEDIA_MEMBER: 'media-member',
      DEAN: 'dean',
      HOD: 'hod',
      COORDINATOR: 'coordinator',
      SOCIAL_MEDIA_HANDLER: 'social-media-handler',
    };
    const slug = slugMap[role.toUpperCase()];
    return slug ? `/login/${slug}` : '/login';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-brand-200 selection:text-brand-800 transition-colors">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden p-6 sm:p-9 space-y-7">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 text-xs font-medium border border-brand-200 dark:border-brand-800">
              <ShieldCheck className="w-4 h-4 text-brand-700 dark:text-brand-300" />
              <span>Kristu Jayanti Institute of Technology Security Gateway</span>
            </div>

            <h1 className="font-serif text-3xl font-semibold text-slate-900 dark:text-slate-50">
              {success ? 'Password Configured' : 'Configure Account Password'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {success
                ? 'Your password has been securely updated and your account is active.'
                : 'Set a new personalized password to activate your institutional access.'}
            </p>
          </div>

          {/* Loading verification state */}
          {verifying && (
            <div className="py-12 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-brand-600 dark:text-brand-300 animate-spin mx-auto" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Checking your link…
              </p>
            </div>
          )}

          {/* Invalid / Expired Token */}
          {!verifying && !tokenValid && !success && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-base">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  Link Invalid or Expired
                </div>
                <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-300">
                  {tokenError}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-200">What should I do?</p>
                <ul className="list-disc list-inside space-y-1.5 text-sm">
                  <li>Check if you received a more recent provisioning email.</li>
                  <li>Password reset links expire 24 hours after being issued.</li>
                  <li>Contact the Kristu Jayanti Institute of Technology Administrator to request a new link.</li>
                </ul>
              </div>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="w-full min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  Back to sign in
                </Link>
              </div>
            </div>
          )}

          {/* Success State */}
          {!verifying && success && (
            <div className="space-y-5 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-50">
                  Account Ready & Active!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Your new password has been configured successfully. Any initial temporary password has been permanently invalidated.
                </p>
              </div>

              {tokenUser && (
                <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm text-left space-y-1.5">
                  <div>
                    <span className="font-medium text-slate-500 dark:text-slate-400">Account:</span>{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">{tokenUser.name}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-500 dark:text-slate-400">Email:</span>{' '}
                    <span className="font-mono text-slate-900 dark:text-white">{tokenUser.email}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-500 dark:text-slate-400">Assigned role:</span>{' '}
                    <span className="font-semibold text-brand-700 dark:text-brand-300">{tokenUser.role}</span>
                  </div>
                </div>
              )}

              <div className="pt-3">
                <Link
                  href={getRoleLoginRoute(tokenUser?.role)}
                  className="w-full min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <span>Continue to sign in</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

          {/* Active Reset Form */}
          {!verifying && tokenValid && !success && (
            <div className="space-y-5">
              {/* User Identity Pill */}
              {tokenUser && (
                <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Account holder</span>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                      {tokenUser.role}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 text-base">{tokenUser.name}</div>
                  <div className="font-mono text-slate-600 dark:text-slate-400 text-sm break-all">{tokenUser.email}</div>
                  {tokenUser.department && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tokenUser.department}</div>
                  )}
                </div>
              )}

              {formError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    New password
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-10 pr-12 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-600 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm new password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your new password"
                      className="w-full pl-10 pr-12 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-600 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1.5">Passwords do not match.</p>
                  )}
                  {confirmPassword && password === confirmPassword && (
                    <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Passwords match.
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 space-y-1">
                  <p className="font-medium text-slate-800 dark:text-slate-200">Good to know</p>
                  <p>• Once set, the initial default password will be permanently disabled.</p>
                  <p>• Use this new password to sign in across the institutional portal.</p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !password || password !== confirmPassword}
                  className="w-full min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Key className="w-4 h-4" />
                      Set password &amp; activate account
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      <footer className="text-center py-5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        Kristu Jayanti University • Kristu Jayanti Institute of Technology • Media Management System
      </footer>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
          <div className="text-sm text-slate-500 dark:text-slate-400">Loading…</div>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
