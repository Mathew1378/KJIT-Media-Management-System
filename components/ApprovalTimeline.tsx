'use client';

import React from 'react';
import { CheckCircle2, Clock, XCircle, ShieldCheck } from 'lucide-react';

export interface ApprovalTimelineProps {
  status: string;
  deanApprovedAt?: string | null;
  hodApprovedAt?: string | null;
  coordinatorApprovedAt?: string | null;
  rejectionReason?: string | null;
}

export default function ApprovalTimeline({
  status,
  deanApprovedAt,
  hodApprovedAt,
  coordinatorApprovedAt,
  rejectionReason,
}: ApprovalTimelineProps) {
  const steps = [
    {
      id: 'COORDINATOR',
      title: 'Program Coordinator',
      subtitle: 'Coordinator Approval Authority',
      approved: !!coordinatorApprovedAt,
      isPending: !coordinatorApprovedAt && status !== 'REJECTED',
      date: coordinatorApprovedAt,
    },
    {
      id: 'HOD',
      title: 'HOD Review',
      subtitle: 'HOD Approval Authority',
      approved: !!hodApprovedAt,
      isPending: !hodApprovedAt && status !== 'REJECTED',
      date: hodApprovedAt,
    },
    {
      id: 'DEAN',
      title: 'Dean Review',
      subtitle: 'Dean Approval Authority',
      approved: !!deanApprovedAt,
      isPending: !deanApprovedAt && status !== 'REJECTED',
      date: deanApprovedAt,
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-serif text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-600 dark:text-brand-300" />
            Approval progress
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Program Coordinator, HOD, and Dean possess equal approval authority. Any one approval completes authorization.
          </p>
        </div>
        <div className="px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-400/10 border border-brand-200 dark:border-brand-800 text-xs font-medium text-brand-800 dark:text-brand-300 whitespace-nowrap">
          {status === 'PUBLISHED' ? 'Approved / published' : status.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}
        </div>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map((step) => {
          const rejected = !step.approved && status === 'REJECTED';
          const tone = step.approved
            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20'
            : rejected
              ? 'border-red-200 dark:border-red-800 bg-red-50/60 dark:bg-red-950/20'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40';
          const iconTone = step.approved
            ? 'bg-emerald-600 text-white'
            : rejected
              ? 'bg-red-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300';

          return (
            <li key={step.id} className={`rounded-xl p-4 border flex items-start gap-3 ${tone}`}>
              <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${iconTone}`}>
                {step.approved ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : rejected ? (
                  <XCircle className="w-5 h-5" />
                ) : (
                  <Clock className="w-5 h-5" />
                )}
              </span>

              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{step.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{step.subtitle}</p>
                <p
                  className={`text-sm font-medium mt-2 ${
                    step.approved
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : rejected
                        ? 'text-red-800 dark:text-red-300'
                        : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {step.approved
                    ? `Approved ${step.date ? `(${new Date(step.date).toLocaleDateString()})` : ''}`
                    : rejected
                      ? 'Rejected'
                      : 'Waiting for review'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {rejectionReason && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-4 text-sm text-red-900 dark:text-red-200 space-y-1.5">
          <span className="font-semibold flex items-center gap-2 text-red-800 dark:text-red-300">
            <XCircle className="w-4 h-4" />
            Feedback from the reviewer
          </span>
          <p className="pl-6 leading-relaxed">{rejectionReason}</p>
        </div>
      )}
    </div>
  );
}
