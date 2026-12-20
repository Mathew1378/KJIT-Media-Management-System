'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ClipboardList,
  Camera,
  FileCheck,
  Share2,
  Lock,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Register',
    text: 'Faculty add the event once: date, venue, audience, dignitaries and poster.',
  },
  {
    icon: Camera,
    title: 'Cover',
    text: 'The media crew is assigned and uploads photos, raw footage and the final reel.',
  },
  {
    icon: FileCheck,
    title: 'Approve',
    text: 'The reel is reviewed in order: Dean, then HOD, then Programme Coordinator.',
  },
  {
    icon: Share2,
    title: 'Publish',
    text: 'The social team posts the approved reel, and reports are ready in 8 formats.',
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: 'easeOut' as const },
});

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-brand-200 selection:text-brand-800 transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(#2F6F66_1px,transparent_1px)] dark:bg-[radial-gradient(#74BAAD_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.12] dark:opacity-[0.14] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />

          <div className="relative max-w-3xl mx-auto px-5 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-24 text-center">
            <motion.p
              {...fadeUp(0)}
              className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 dark:text-brand-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500" aria-hidden="true" />
              Kristu Jayanti Institute of Technology
            </motion.p>

            <motion.h1
              {...fadeUp(0.08)}
              className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1] text-slate-900 dark:text-slate-50"
            >
              Media Management System
            </motion.h1>

            <motion.p
              {...fadeUp(0.16)}
              className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl mx-auto"
            >
              Official internal platform for managing departmental events, media coverage, cloud archives, and academic reporting.
            </motion.p>

            <motion.div
              {...fadeUp(0.24)}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3"
            >
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-xl bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm transition-colors duration-200 active:scale-[0.98]"
              >
                Sign in
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 font-semibold text-sm transition-colors duration-200"
              >
                See how it works
              </a>
            </motion.div>

            <motion.ul
              {...fadeUp(0.32)}
              className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-600 dark:text-slate-400"
            >
              <li className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-600 dark:text-brand-300" />
                Role-based access
              </li>
              <li className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-brand-600 dark:text-brand-300" />
                Google Drive storage
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-600 dark:text-brand-300" />
                3-stage approvals
              </li>
            </motion.ul>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="max-w-5xl mx-auto px-5 sm:px-6 py-14 sm:py-20 scroll-mt-20">
          <div className="max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
              One event, one record, from start to report
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 leading-relaxed">
              No more scattered messages and spreadsheets. Each event moves through the same four steps.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-sm font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                      Step {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-white py-10 border-t border-slate-800 text-sm">
        <div className="max-w-[1536px] mx-auto px-5 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <div className="font-serif font-semibold text-base text-white">
              Kristu Jayanti University (Deemed to be University)
            </div>
            <div className="text-slate-400">Kristu Jayanti Institute of Technology</div>
            <div className="text-brand-300 text-xs">
              K. Narayanapura, Kothanur P.O., Bengaluru - 560077, Karnataka, India
            </div>
          </div>

          <div className="text-slate-400 text-xs space-y-1 md:text-right">
            <div>&copy; {new Date().getFullYear()} Kristu Jayanti University. All rights reserved.</div>
            <div className="text-slate-500">
              Developed By: Mathews T. Kovoor - 25MCAA31 and Nidhin Kumar N - 25MCAA36 (2025 - 2027)
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
