'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  UploadCloud,
  CheckCircle2,
  Image as ImageIcon,
  MapPin,
  ArrowLeft,
  AlertCircle,
  Folder,
  ExternalLink,
  Copy,
  Check,
  PlusCircle,
  Film,
  User,
  Calendar,
  HardDrive,
} from 'lucide-react';
import GoogleDriveCard from '@/components/GoogleDriveCard';

interface EventOption {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  status: string;
  driveFolderUrl?: string;
  driveFolderId?: string;
  driveFolderAddedBy?: string;
  driveFolderAddedAt?: string;
  mediaAssets?: any[];
}

export default function UploadMediaPage() {
  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [fileType, setFileType] = useState<'GEOTAGGED' | 'RAW' | 'FINAL_REEL'>('GEOTAGGED');
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [photographer, setPhotographer] = useState('');
  const [reelDescription, setReelDescription] = useState('');
  const [editorName, setEditorName] = useState('');

  // Geotag fields
  const [lat, setLat] = useState('13.0581');
  const [lng, setLng] = useState('77.6433');
  const [locationName, setLocationName] = useState('KJIT Main Campus, Bengaluru');

  // Google Drive Link fields
  const [driveUrlInput, setDriveUrlInput] = useState('');
  const [savingDriveLink, setSavingDriveLink] = useState(false);
  const [driveLinkMsg, setDriveLinkMsg] = useState('');

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [user, setUser] = useState<{ role: string; name: string } | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchEvents = () => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (data.events) {
          setEvents(data.events);
          if (data.events.length > 0 && !selectedEventId) {
            setSelectedEventId(data.events[0].id);
          }
        }
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        if (data.permissions) setPermissions(data.permissions);
      })
      .catch(() => {});

    fetchEvents();
  }, []);

  const activeEvent = events.find((e) => e.id === selectedEventId);

  useEffect(() => {
    if (activeEvent?.driveFolderUrl) {
      setDriveUrlInput(activeEvent.driveFolderUrl);
    } else {
      setDriveUrlInput('');
    }
  }, [selectedEventId, activeEvent]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 || !selectedEventId) {
      setError('Please select an event and at least one file to upload');
      return;
    }

    setUploading(true);
    setMsg('');
    setError('');

    let successCount = 0;
    let currentAttemptIndex = 0;
    let failedIndex = -1;
    let lastErrorMessage = '';

    try {
      for (let i = 0; i < files.length; i++) {
        currentAttemptIndex = i;
        const file = files[i];

        const formData = new FormData();
        formData.append('file', file);
        formData.append('eventId', selectedEventId);
        formData.append('fileType', fileType);
        formData.append('caption', caption || `${file.name}`);

        if (fileType === 'GEOTAGGED') {
          formData.append(
            'geotagData',
            JSON.stringify({
              lat: parseFloat(lat),
              lng: parseFloat(lng),
              locationName,
              photographer: photographer || 'Media Crew Member',
              timestamp: new Date().toLocaleString(),
            })
          );
        } else if (fileType === 'FINAL_REEL') {
          formData.append(
            'geotagData',
            JSON.stringify({
              editorName: editorName || 'Event Editor',
              reelDescription: reelDescription || 'Final Edited Reel Version',
              timestamp: new Date().toLocaleString(),
            })
          );
        }

        const res = await fetch('/api/media/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json().catch(() => null);

        if (res.ok && data?.success) {
          successCount++;
        } else {
          lastErrorMessage = data?.error || `Upload failed for ${file.name} (HTTP ${res.status})`;
          failedIndex = i;
          break;
        }
      }

      // Refresh gallery whenever at least one upload succeeds
      if (successCount > 0) {
        fetchEvents();
      }

      // Handle partial or total failure
      if (failedIndex !== -1) {
        // Remove successfully uploaded files; retain failed and unattempted files
        const remainingFiles = files.slice(failedIndex);
        setFiles(remainingFiles);

        if (successCount > 0) {
          setError(`Partially uploaded: ${successCount} file(s) succeeded. ${lastErrorMessage}. Remaining ${remainingFiles.length} file(s) retained for retry.`);
        } else {
          setError(lastErrorMessage || 'Upload failed. Please check file format, size, and connection.');
        }
        setUploading(false);
        return;
      }

      // All files in batch succeeded
      if (fileType === 'FINAL_REEL') {
        setMsg('Final Reel version uploaded successfully! Department approval chain initiated.');
      } else {
        setMsg(`Successfully uploaded ${successCount} ${fileType} asset(s) to Google Drive storage.`);
      }

      setFiles([]);
      setCaption('');
      setUploading(false);
    } catch (err: any) {
      if (successCount > 0) {
        fetchEvents();
      }
      const remainingFiles = files.slice(currentAttemptIndex);
      setFiles(remainingFiles);
      setError(err?.message || 'Upload request error');
      setUploading(false);
    }
  };

  const handleSaveDriveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !driveUrlInput) return;

    setSavingDriveLink(true);
    setDriveLinkMsg('');

    try {
      const res = await fetch(`/api/events/${selectedEventId}/drive-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driveFolderUrl: driveUrlInput }),
      });

      const data = await res.json();
      if (res.ok) {
        setDriveLinkMsg('Google Drive Folder Link saved successfully!');
        fetchEvents();
      } else {
        setError(data.error || 'Failed to save Drive link');
      }
      setSavingDriveLink(false);
    } catch (err) {
      setSavingDriveLink(false);
    }
  };

  if (!loading && events.length === 0) {
    const canRegisterEvents = user?.role === 'FACULTY';

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-serif">
            <UploadCloud className="w-6 h-6 text-brand-700 dark:text-brand-300" />
            Upload media
          </h1>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 sm:p-12 text-center space-y-4 shadow-sm">
          <UploadCloud className="w-12 h-12 text-slate-300 mx-auto" />
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            {canRegisterEvents
              ? "Your department hasn't registered any events yet"
              : "No Registered Events Available"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
            {canRegisterEvents
              ? "Media uploads and Google Drive repository attachments require a registered department event."
              : "No registered events are currently available for media uploads. Please contact your Faculty member or department coordinator to ensure that the event is registered."}
          </p>
          {canRegisterEvents && (
            <Link
              href="/dashboard/events/new"
              className="inline-flex items-center gap-2 px-6 min-h-[44px] bg-brand-600 dark:bg-brand-400 text-white dark:text-slate-950 text-sm font-semibold rounded-xl hover:bg-brand-700 dark:hover:bg-brand-300 transition-colors duration-200"
            >
              <PlusCircle className="w-4 h-4" /> Register your first event
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Filter media assets by category
  const eventMedia = activeEvent?.mediaAssets || [];
  const geotaggedMedia = eventMedia.filter((m) => m.fileType === 'GEOTAGGED');
  const rawMedia = eventMedia.filter((m) => m.fileType === 'RAW');
  const finalReelMedia = eventMedia.filter((m) => m.fileType === 'FINAL_REEL');

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* HEADER */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to overview
        </Link>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50 font-serif">
          Upload media
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
          Add geotagged photos, raw press images and final reels. Files sync to the Kristu Jayanti Google Drive.
        </p>
      </div>

      {msg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm p-4 rounded-2xl flex items-center gap-2" role="status">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-sm p-4 rounded-2xl flex items-center gap-2" role="alert">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* EVENT SELECTOR */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-2">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Event <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
        </label>
        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-medium focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
        >
          {events.map((evt) => (
            <option key={evt.id} value={evt.id}>
              {evt.name} ({new Date(evt.dateTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}) — [{evt.status.replace(/_/g, ' ')}]
            </option>
          ))}
        </select>
      </div>

      {/* PROMINENT BRANDED GOOGLE DRIVE CARD */}
      {activeEvent && (
        <GoogleDriveCard
          driveFolderLink={activeEvent.driveFolderUrl}
          eventName={activeEvent.name}
          addedBy={activeEvent.driveFolderAddedBy || 'Media Team Operations'}
          date={activeEvent.driveFolderAddedAt ? new Date(activeEvent.driveFolderAddedAt).toLocaleDateString('en-IN') : 'Current Year'}
          status={activeEvent.driveFolderUrl ? 'Synced & Active' : 'Drive Link Pending'}
        />
      )}

      {/* GOOGLE DRIVE LINK ATTACHMENT FORM */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
            <Folder className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Link a Google Drive folder</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">For raw video and very large files, paste the folder link here.</p>
          </div>
        </div>

        <form onSubmit={handleSaveDriveLink} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              value={driveUrlInput}
              onChange={(e) => setDriveUrlInput(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              className="flex-1 px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={savingDriveLink}
              className="px-6 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 shrink-0 disabled:opacity-60"
            >
              {savingDriveLink ? 'Saving…' : 'Save link'}
            </button>
          </div>

          {driveLinkMsg && (
            <p className="text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5" role="status">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {driveLinkMsg}
            </p>
          )}
        </form>
      </div>

      {/* 3 CATEGORIES UPLOAD FORM */}
      <form onSubmit={handleUpload} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 space-y-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">Add files</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Pick a category, then choose your files</p>
          </div>
          <span className="text-xs font-medium text-brand-800 dark:text-brand-300 bg-brand-50 dark:bg-brand-400/10 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-800">
            Auto-synced to Drive
          </span>
        </div>

        {/* 3 Category Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { type: 'GEOTAGGED', label: 'Geotagged photos', sub: 'With location details', path: '/GeoTagged' },
            { type: 'RAW', label: 'Raw photos', sub: 'High-resolution press images', path: '/RawPhotos' },
            { type: 'FINAL_REEL', label: 'Final edited reel', sub: 'Highlight video for approval', path: '/FinalReel' },
          ].map((cat) => (
            <button
              key={cat.type}
              type="button"
              onClick={() => setFileType(cat.type as any)}
              aria-pressed={fileType === cat.type}
              className={`p-4 min-h-[88px] rounded-2xl border-2 text-left transition-colors duration-200 relative ${
                fileType === cat.type
                  ? 'bg-brand-50 dark:bg-brand-400/10 border-brand-600 dark:border-brand-400 text-slate-900 dark:text-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-300 dark:hover:border-brand-700'
              }`}
            >
              <div className="text-sm font-semibold flex items-center justify-between gap-2">
                {cat.label}
                {fileType === cat.type && <CheckCircle2 className="w-4 h-4 text-brand-600 dark:text-brand-300 shrink-0" />}
              </div>
              <div className="text-sm mt-1 text-slate-600 dark:text-slate-400">
                {cat.sub}
              </div>
              <div className="text-xs font-mono mt-2 text-slate-500 dark:text-slate-400">
                Folder: {cat.path}
              </div>
            </button>
          ))}
        </div>

        {/* Category Inputs */}
        {fileType === 'GEOTAGGED' && (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-600 dark:text-brand-300" /> Location details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Latitude</label>
                <input
                  type="text"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-mono font-semibold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Longitude</label>
                <input
                  type="text"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-mono font-semibold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Location name</label>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {fileType === 'FINAL_REEL' && (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Film className="w-4 h-4 text-brand-600 dark:text-brand-300" /> Reel and editor details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Editor name</label>
                <input
                  type="text"
                  value={editorName}
                  onChange={(e) => setEditorName(e.target.value)}
                  placeholder="e.g. Rahul Varma (Video Editor)"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Version description</label>
                <input
                  type="text"
                  value={reelDescription}
                  onChange={(e) => setReelDescription(e.target.value)}
                  placeholder="e.g. Final Version 2 with audio mix"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-xs font-semibold"
                />
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5">
              Note: Uploading a new Final Reel version updates the event status to <strong>REEL SUBMITTED</strong> and triggers the 3-stage department approval chain (Program Coordinator &rarr; HOD &rarr; Dean).
            </p>
          </div>
        )}

        {/* File Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Choose files <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
          </label>
          <input
            type="file"
            multiple={fileType !== 'FINAL_REEL'}
            required
            onChange={(e) => setFiles(e.target.files ? Array.from(e.target.files) : [])}
            className="w-full text-sm text-slate-700 dark:text-slate-300 file:mr-4 file:min-h-[44px] file:py-2 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand-600 dark:file:bg-brand-400 file:text-white dark:file:text-slate-950 hover:file:bg-brand-700 cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3"
          />
          {files.length > 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-400" role="status">
              Selected {files.length} file(s): {files.map((f) => f.name).join(', ')}
            </p>
          )}
        </div>

        {/* Caption */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Caption (optional)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-medium focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
            placeholder="e.g. Keynote Speaker Inaugural Address"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-end">
          <button
            type="submit"
            disabled={uploading}
            className="w-full sm:w-auto px-6 sm:px-8 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <UploadCloud className="w-4 h-4" />
            {uploading ? 'Uploading…' : `Upload ${files.length || 1} File(s) as ${fileType}`}
          </button>
        </div>
      </form>

      {/* EDITORIAL MEDIA GALLERIES SECTION */}
      <div className="space-y-8 pt-6">
        <div className="border-b border-slate-200 dark:border-slate-700 pb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">
            Uploaded Media Asset Galleries ({activeEvent?.name || 'Selected Event'})
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {eventMedia.length} files in total
          </span>
        </div>

        {/* SECTION 1: GEOTAGGED PHOTOS */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-600 dark:text-brand-300" />
              Geotagged photos ({geotaggedMedia.length})
            </h3>
            <span className="text-xs font-medium bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-800 whitespace-nowrap">
              Press release ready
            </span>
          </div>

          {geotaggedMedia.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/30">
              No geotagged photos yet for this event.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {geotaggedMedia.map((media) => (
                <div key={media.id} className="group bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:border-brand-300 dark:hover:border-brand-700 transition-colors duration-200 space-y-3 p-3">
                  <div className="relative h-44 bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden">
                    <img src={media.fileUrl} alt={media.caption} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                    <div className="absolute top-2 left-2 bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 text-xs font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brand-600 dark:text-brand-300" />
                      <span>GeoTagged</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{media.caption || 'Event Image'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                      <User className="w-3 h-3 text-slate-400" /> {media.uploadedBy?.name || 'Media Member'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: RAW PHOTOS */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-brand-600 dark:text-brand-300" />
              Raw photos ({rawMedia.length})
            </h3>
            <span className="text-xs font-medium bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-800 whitespace-nowrap">
              High-res archive
            </span>
          </div>

          {rawMedia.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/30">
              No raw photos yet for this event.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {rawMedia.map((media) => (
                <div key={media.id} className="group bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:border-brand-300 dark:hover:border-brand-700 transition-colors duration-200 p-2 space-y-2">
                  <div className="h-36 bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden">
                    <img src={media.fileUrl} alt={media.caption} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate px-1">{media.caption || 'Raw Photo'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 3: FINAL EDITED REEL */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Film className="w-5 h-5 text-brand-600 dark:text-brand-300" />
              Final edited reel ({finalReelMedia.length})
            </h3>
            <span className="text-xs font-medium bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-800 whitespace-nowrap">
              For approval
            </span>
          </div>

          {finalReelMedia.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/30">
              No final reel yet. Uploading one starts the 3-stage approval.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {finalReelMedia.map((media) => (
                <div key={media.id} className="bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-brand-700 dark:text-brand-300">
                      Reel highlight
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {new Date(media.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{media.caption || 'Final Reel Highlight'}</p>
                  <div className="pt-2 text-sm text-slate-600 dark:text-slate-400">
                    Editor: <span className="font-semibold text-slate-900 dark:text-slate-100">{media.uploadedBy?.name || 'Event Editor'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
