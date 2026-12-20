'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Film,
  ArrowLeft,
  Download,
  AlertCircle,
  Building2,
  ShieldCheck,
  ExternalLink,
  Tag,
  User,
  MessageSquare,
} from 'lucide-react';
import ApprovalTimeline from '@/components/ApprovalTimeline';
import StatusBadge from '@/components/StatusBadge';

interface ApprovalEvent {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  venue: string;
  status: string;
  createdBy: { name: string; email: string; department: string };
  mediaAssets: { id: string; fileName: string; fileId: string; caption: string; fileType: string; fileUrl?: string }[];
  approvalSteps: {
    stage: string;
    status: string;
    comments: string;
    reviewedAt: string;
    reviewer: { name: string; role: string } | null;
  }[];
}

export default function ApprovalsPage() {
  const [events, setEvents] = useState<ApprovalEvent[]>([]);
  const [userStage, setUserStage] = useState<string>('DEAN');
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [activeEvent, setActiveEvent] = useState<ApprovalEvent | null>(null);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchApprovals = () => {
    fetch('/api/approvals')
      .then((res) => res.json())
      .then((data) => {
        if (data.events) setEvents(data.events);
        if (data.userStage) setUserStage(data.userStage);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleDecision = async (action: 'APPROVE' | 'REJECT') => {
    if (!activeEvent) return;
    setSubmitting(true);
    setMsg('');
    setError('');

    try {
      const res = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: activeEvent.id,
          action,
          comments,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to process decision');
        setSubmitting(false);
        return;
      }

      setMsg(
        action === 'APPROVE'
          ? `Approved event final reel successfully! Status updated to ${data.newStatus}.`
          : `Rejected event reel with comments. Returned to Editor for revision.`
      );

      setActiveEvent(null);
      setComments('');
      setSubmitting(false);
      fetchApprovals();
    } catch (err: any) {
      setError('Connection error');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to overview
          </Link>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50 font-serif">
            Approvals
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
            Program Coordinator, HOD, and Dean each have independent authority to approve.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-2xl flex items-center gap-3 shrink-0">
          <ShieldCheck className="w-5 h-5 text-brand-700 dark:text-brand-300" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Your review stage</div>
            <div className="text-sm text-brand-700 dark:text-brand-300 font-semibold">{userStage}</div>
          </div>
        </div>
      </div>

      {msg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm p-4 rounded-2xl flex items-center gap-2" role="status">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{msg}</span>
        </div>
      )}

      {/* EVENTS APPROVAL QUEUE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">Waiting for your review</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Check the reel, then approve or ask for changes</p>
          </div>
          <span className="text-sm font-medium text-brand-800 dark:text-brand-300 bg-brand-50 dark:bg-brand-400/10 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-800 whitespace-nowrap tabular-nums">
            {events.length} in queue
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-4" aria-busy="true" aria-label="Loading approvals">
            {[0, 1].map((n) => (
              <div key={n} className="space-y-3 animate-pulse">
                <div className="h-5 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-24 rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="p-14 text-center space-y-3 bg-[radial-gradient(#93A39D_1px,transparent_1px)] [background-size:20px_20px]">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">You&apos;re all caught up</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Nothing is waiting for your review right now.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {events.map((evt) => {
              const reelAsset = evt.mediaAssets?.find((m) => m.fileType === 'FINAL_REEL') || evt.mediaAssets?.[0];

              return (
                <div key={evt.id} className="p-4 sm:p-6 lg:p-8 space-y-5 transition-colors">
                  {/* Event Summary & Action */}
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-3 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                          {evt.category}
                        </span>
                        <StatusBadge status={evt.status} size="sm" />
                      </div>

                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        <Link href={`/dashboard/events/${evt.id}`} className="hover:text-brand-700 dark:hover:text-brand-300">
                          {evt.name}
                        </Link>
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        Organized by <strong className="text-slate-800 dark:text-slate-100">{evt.createdBy?.name}</strong> ({evt.createdBy?.department}) • Scheduled for{' '}
                        <strong>{new Date(evt.dateTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong> • Venue: {evt.venue}
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveEvent(evt)}
                      className="w-full lg:w-auto justify-center px-6 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-2 shrink-0"
                    >
                      <FileCheck className="w-4 h-4" />
                      <span>Review &amp; decide</span>
                    </button>
                  </div>

                  {/* VISUAL APPROVAL TIMELINE */}
                  <ApprovalTimeline
                    status={evt.status}
                    deanApprovedAt={evt.approvalSteps?.find((s) => s.stage === 'DEAN' && s.status === 'APPROVED')?.reviewedAt}
                    hodApprovedAt={evt.approvalSteps?.find((s) => s.stage === 'HOD' && s.status === 'APPROVED')?.reviewedAt}
                    coordinatorApprovedAt={evt.approvalSteps?.find((s) => s.stage === 'COORDINATOR' && s.status === 'APPROVED')?.reviewedAt}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* REVIEW DECISION MODAL DIALOG */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Review decision">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-8 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-sm font-medium bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 border border-brand-200 dark:border-brand-800 px-3 py-1 rounded-full">
                  {userStage} review
                </span>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif mt-2">{activeEvent.name}</h3>
              </div>
              <button
                onClick={() => setActiveEvent(null)}
                aria-label="Close" className="w-11 h-11 shrink-0 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3.5 rounded-xl" role="alert">
                {error}
              </div>
            )}

            {/* Reel Download & Stream Section */}
            {activeEvent.mediaAssets && activeEvent.mediaAssets.length > 0 ? (
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-2xl p-4 space-y-3">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Film className="w-4 h-4 text-brand-600 dark:text-brand-300" /> Final reel
                </span>
                {activeEvent.mediaAssets.map((asset) => (
                  <div key={asset.id} className="flex items-center justify-between gap-3 text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-700 dark:text-slate-200 font-medium truncate min-w-0">
                      {asset.fileName}
                    </span>
                    <a
                      href={asset.fileUrl || `/api/media/file/${asset.fileId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-400/10 flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 transition-colors shrink-0"
                    >
                      <Download className="w-4 h-4" /> Watch reel
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-slate-500 dark:text-slate-400">
                No final reel has been uploaded yet.
              </div>
            )}

            {/* Comments Form */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Your comments <span className="text-slate-500 dark:text-slate-400 font-normal">(required if you ask for changes)</span>
              </label>
              <textarea
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none font-medium"
                placeholder="e.g. Please trim the intro and add the department logo."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleDecision('REJECT')}
                disabled={submitting}
                className="px-6 min-h-[48px] justify-center bg-transparent hover:bg-red-50 dark:hover:bg-red-950/30 text-red-700 dark:text-red-300 font-medium text-sm rounded-xl border border-red-300 dark:border-red-800 transition-colors duration-200 flex items-center gap-1.5 disabled:opacity-60"
              >
                <XCircle className="w-4 h-4" /> Ask for changes
              </button>

              <button
                type="button"
                onClick={() => handleDecision('APPROVE')}
                disabled={submitting}
                className="px-7 min-h-[48px] justify-center bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-1.5 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
