'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CalendarDays,
  MapPin,
  Users,
  Clock,
  Tag,
  UploadCloud,
  FileCheck,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Film,
  Image as ImageIcon,
  UserCheck,
  ArrowLeft,
  Download,
  AlertCircle,
  Sparkles,
  Building2,
  Trash2,
} from 'lucide-react';
import GoogleDriveCard from '@/components/GoogleDriveCard';
import StatusBadge from '@/components/StatusBadge';
import ApprovalTimeline from '@/components/ApprovalTimeline';
import { parseChiefGuest } from '@/lib/dateUtils';

interface EventDetail {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  venue: string;
  expectedAudience: string;
  dignitariesJson: string;
  chiefGuest: string;
  guestCount: number;
  specialInstructions: string;
  mediaDeadline: string;
  status: string;
  posterFileId?: string;
  posterFileName?: string;
  driveFolderUrl?: string;
  driveFolderId?: string;
  driveFolderAddedBy?: string;
  driveFolderAddedAt?: string;
  createdBy: { name: string; email: string; department: string };
  assignments: { id: string; roleInEvent: string; user: { name: string; role: string } }[];
  mediaAssets: {
    id: string;
    fileName: string;
    fileType: string;
    fileId: string;
    drivePath: string;
    caption: string;
    geotagData: string;
    createdAt: string;
    uploader: { name: string; role: string };
  }[];
  approvalSteps: {
    id: string;
    stage: string;
    status: string;
    comments: string;
    reviewedAt: string;
    reviewer: { name: string; role: string } | null;
  }[];
}

export default function EventDetailPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');

    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete event');
      }

      router.push('/dashboard');
    } catch (err: any) {
      setDeleteError(err.message || 'An unexpected error occurred while deleting the event.');
      setDeleting(false);
    }
  };

  const fetchEvent = () => {
    fetch(`/api/events/${eventId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.event) setEvent(data.event);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });

    fetchEvent();
  }, [eventId]);

  if (loading) {
    return <div className="p-16 text-center text-xs text-slate-400 font-medium">Loading event details...</div>;
  }

  if (!event) {
    return (
      <div className="p-16 text-center space-y-4">
        <div className="text-slate-600 dark:text-slate-400 font-semibold text-lg">Event Not Found</div>
        <Link href="/dashboard" className="text-xs text-brand-700 dark:text-brand-300 underline font-semibold">
          Return to Dashboard Overview
        </Link>
      </div>
    );
  }

  const dignitaries = JSON.parse(event.dignitariesJson || '[]');

  return (
    <div className="space-y-10">
      {/* BACK LINK */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to overview
        </Link>
      </div>

      {/* EVENT HEADER */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-8 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-3 max-w-3xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                {event.category}
              </span>
              <StatusBadge status={event.status} size="md" />
            </div>

            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50 font-serif leading-tight break-words">
              {event.name}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-400">
              Registered by <strong className="font-semibold text-slate-900 dark:text-slate-100">{event.createdBy?.name}</strong> ({event.createdBy?.department}) • Kristu Jayanti Institute of Technology
            </p>
          </div>

          {/* Actions: one clear primary, the rest quiet */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {['MEDIA_HEAD', 'ADMIN'].includes(user?.role) && (
              <Link
                href="/dashboard/assignments"
                className="inline-flex items-center justify-center min-h-[44px] px-5 bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200"
              >
                Assign media team
              </Link>
            )}

            {['MEDIA_HEAD', 'MEDIA_MEMBER', 'ADMIN'].includes(user?.role) && (
              <Link
                href="/dashboard/uploads"
                className="inline-flex items-center justify-center min-h-[44px] px-5 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl transition-colors duration-200"
              >
                Upload media
              </Link>
            )}

            {['FACULTY', 'DEAN', 'HOD', 'COORDINATOR'].includes(user?.role) && (
              <Link
                href={`/dashboard/reports?eventId=${event.id}`}
                className="inline-flex items-center justify-center min-h-[44px] px-5 bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200"
              >
                Generate report
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-clay-700 dark:text-clay-300 border border-clay-200 dark:border-clay-800 hover:bg-clay-50 dark:hover:bg-clay-950/30 font-medium text-sm rounded-xl transition-colors duration-200"
              >
                <Trash2 className="w-4 h-4" /> Delete event
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PROMINENT GOOGLE DRIVE CARD */}
      <GoogleDriveCard
        driveFolderLink={event.driveFolderUrl}
        eventName={event.name}
        addedBy={event.driveFolderAddedBy || 'Media Team'}
        date={event.driveFolderAddedAt ? new Date(event.driveFolderAddedAt).toLocaleDateString('en-IN') : 'Current Year'}
        status={event.driveFolderUrl ? 'Synced & Active' : 'Drive Link Pending'}
      />

      {/* SECTION CARDS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-8">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-5 lg:space-y-8">
          {/* EVENT DETAILS SPEC CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 shadow-sm space-y-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-brand-700 dark:text-brand-300" />
              Event Schedule & Specifications
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block">Date & Time</span>
                <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-brand-700 dark:text-brand-300" />
                  {new Date(event.dateTime).toLocaleString('en-IN')}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block">Venue</span>
                <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  {event.venue}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block">Expected Audience</span>
                <div className="font-semibold text-slate-800 dark:text-slate-100 text-xs">{event.expectedAudience}</div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/40 p-4 rounded-2xl border border-amber-200 dark:border-amber-800 space-y-1">
                <span className="text-xs font-semibold text-amber-800 dark:text-brand-200 block">Coverage Deadline</span>
                <div className="font-semibold text-amber-950 text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  {new Date(event.mediaDeadline).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {(() => {
              const cg = parseChiefGuest(event.chiefGuest);
              if (!cg.name) return null;
              return (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-sm font-medium text-slate-400 block mb-1">Keynote / Chief Guest</span>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                    {cg.name}
                    {(cg.designation || cg.organisation) && (
                      <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold block sm:inline sm:ml-2">
                        ({[cg.designation, cg.organisation].filter(Boolean).join(', ')})
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}

            {event.posterFileId && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs space-y-2">
                <span className="text-xs font-semibold text-slate-400 block">Event Poster</span>
                <div className="max-w-md rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md">
                  <img
                    src={`/api/media/file/${event.posterFileId}`}
                    alt={`${event.name} Poster`}
                    className="w-full max-h-72 object-contain bg-slate-50 dark:bg-slate-800/60"
                  />
                </div>
              </div>
            )}

            {event.specialInstructions && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-sm font-medium text-slate-400 block mb-1">Special Instructions for Media Team</span>
                <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 font-medium italic leading-relaxed">
                  "{event.specialInstructions}"
                </p>
              </div>
            )}
          </div>

          {/* DIGNITARIES TABLE */}
          {dignitaries.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                Visiting Dignitaries & Resource Persons ({dignitaries.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold text-xs">
                    <tr>
                      <th className="p-3">Dignitary Name</th>
                      <th className="p-3">Designation</th>
                      <th className="p-3">Organisation / Affiliation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-100">
                    {dignitaries.map((d: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                        <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{d.name}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-400">{d.designation}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-400">{d.organisation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MEDIA ASSETS GALLERY */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Uploaded Media Assets ({event.mediaAssets.length})
              </h2>
              <span className="text-xs font-semibold text-slate-400">Google Drive Storage</span>
            </div>

            {event.mediaAssets.length === 0 ? (
              <div className="p-12 text-center space-y-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">No media assets uploaded yet for this event.</p>
                {['MEDIA_HEAD', 'MEDIA_MEMBER', 'FACULTY', 'ADMIN'].includes(user?.role) && (
                  <Link
                    href="/dashboard/uploads"
                    className="inline-flex items-center gap-2 px-5 min-h-[44px] bg-brand-600 text-white text-sm font-semibold rounded-xl shadow transition-colors font-sans"
                  >
                    <UploadCloud className="w-4 h-4" /> Upload Media Now
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {event.mediaAssets.map((asset) => (
                  <div key={asset.id} className="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-slate-50 dark:bg-slate-800/60 space-y-3 text-xs shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">{asset.fileName}</span>
                      <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900/40 text-brand-700 dark:text-brand-300 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                        {asset.fileType}
                      </span>
                    </div>

                    {asset.caption && <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{asset.caption}"</p>}

                    <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-700 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">By {asset.uploader?.name}</span>
                      <a
                        href={`/api/media/file/${asset.fileId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-brand-700 dark:text-brand-300 hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Stream
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Assignments & Approvals */}
        <div className="space-y-8">
          {/* MEDIA TEAM ASSIGNMENTS */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
              <span>Assigned Media Team</span>
              <Users className="w-5 h-5 text-brand-700 dark:text-brand-300" />
            </h2>

            {event.assignments.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium">No media team personnel assigned yet.</p>
            ) : (
              <div className="space-y-3">
                {event.assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">{a.user?.name}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{a.user?.role}</span>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-brand-200 border border-amber-300 dark:border-amber-700">
                      {a.roleInEvent}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3-STAGE APPROVAL WORKFLOW STATUS */}
          <ApprovalTimeline
            status={event.status}
            deanApprovedAt={event.approvalSteps?.find((s) => s.stage === 'DEAN' && s.status === 'APPROVED')?.reviewedAt}
            hodApprovedAt={event.approvalSteps?.find((s) => s.stage === 'HOD' && s.status === 'APPROVED')?.reviewedAt}
            coordinatorApprovedAt={event.approvalSteps?.find((s) => s.stage === 'COORDINATOR' && s.status === 'APPROVED')?.reviewedAt}
          />
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL (ADMIN ONLY) */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-sm border border-rose-200 dark:border-rose-800 space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-100 dark:bg-rose-900/40 rounded-2xl text-rose-600 dark:text-rose-400 shrink-0">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-serif">
                  Delete Event
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Are you sure you want to permanently delete this event? This action cannot be undone.
                </p>
              </div>
            </div>

            {/* Event Summary Card in Modal */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-400 text-xs">Event Name</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {event.category}
                </span>
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                {event.name}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                <div>
                  <span className="text-slate-400 block text-xs">Date:</span>
                  {new Date(event.dateTime).toLocaleDateString('en-IN')}
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Venue:</span>
                  {event.venue}
                </div>
              </div>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl p-3 text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
              <strong>Warning:</strong> Deleting this event will permanently remove its assigned media personnel, uploaded media assets, approval history, and generated reports. This action will be recorded in the System Audit Logs.
            </div>

            {deleteError && (
              <div className="p-3 bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-700 rounded-xl text-red-800 dark:text-red-300 text-xs font-semibold">
                {deleteError}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!deleting) {
                    setShowDeleteModal(false);
                    setDeleteError('');
                  }
                }}
                disabled={deleting}
                className="px-5 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-6 min-h-[44px] bg-clay-600 hover:bg-clay-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" /> Confirm Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
