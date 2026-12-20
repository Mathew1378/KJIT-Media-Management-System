'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Calendar,
  MapPin,
  Building2,
  Users,
  Video,
  ExternalLink,
  Share2,
  Instagram,
  Linkedin,
  AlertCircle,
  Clock,
  Save,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { formatChiefGuest } from '@/lib/dateUtils';

interface MediaAsset {
  id: string;
  fileName: string;
  fileId: string;
  fileType: string;
  drivePath: string;
}

interface ApprovalStep {
  stage: string;
  status: string;
  comments?: string;
  reviewedAt?: string;
  reviewer?: { name: string; role: string };
}

interface Publication {
  id?: string;
  caption?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  instagramPosted?: boolean;
  linkedinPosted?: boolean;
  status?: string;
  postedAt?: string;
}

export interface ApprovedEvent {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  venue: string;
  expectedAudience: string;
  dignitariesJson: string;
  chiefGuest?: string;
  specialInstructions?: string;
  createdBy: { name: string; email: string; department: string };
  mediaAssets: MediaAsset[];
  approvalSteps: ApprovalStep[];
  socialMediaPublication?: Publication | null;
}

interface WorkspaceProps {
  event: ApprovedEvent;
  onClose: () => void;
  onSaved?: () => void;
}

export default function SocialMediaWorkspace({ event, onClose, onSaved }: WorkspaceProps) {
  const publication = event.socialMediaPublication || {};

  const [caption, setCaption] = useState<string>(publication.caption || '');
  const [instagramUrl, setInstagramUrl] = useState<string>(publication.instagramUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState<string>(publication.linkedinUrl || '');
  const [instagramPosted, setInstagramPosted] = useState<boolean>(
    publication.instagramPosted || Boolean(publication.instagramUrl)
  );
  const [linkedinPosted, setLinkedinPosted] = useState<boolean>(
    publication.linkedinPosted || Boolean(publication.linkedinUrl)
  );

  const [generatingCaption, setGeneratingCaption] = useState(false);
  const [aiInfo, setAiInfo] = useState<{ provider?: string; isAi?: boolean } | null>(null);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Derive status
  const isIgActive = instagramPosted || instagramUrl.trim().length > 0;
  const isLinkedinActive = linkedinPosted || linkedinUrl.trim().length > 0;
  
  let currentDerivedStatus = 'AWAITING_SOCIAL_MEDIA';
  if (isIgActive && isLinkedinActive) {
    currentDerivedStatus = 'PUBLISHED';
  } else if (isIgActive || isLinkedinActive) {
    currentDerivedStatus = 'PARTIALLY_POSTED';
  }

  // Parse dignitaries
  let dignitaries: { name: string; designation: string; organisation: string }[] = [];
  try {
    dignitaries = JSON.parse(event.dignitariesJson || '[]');
  } catch (e) {}

  const finalReel = event.mediaAssets.find((m) => m.fileType === 'FINAL_REEL') || event.mediaAssets[0];

  const handleGenerateCaption = async () => {
    setGeneratingCaption(true);
    setMsg(null);
    try {
      const res = await fetch('/api/social-media/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: event.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: 'error', text: data.error || 'Failed to generate AI caption.' });
        setGeneratingCaption(false);
        return;
      }
      setCaption(data.caption);
      setAiInfo({ provider: data.provider, isAi: data.isAiGenerated });
      setGeneratingCaption(false);
    } catch (err) {
      setMsg({ type: 'error', text: 'Error connecting to caption generator.' });
      setGeneratingCaption(false);
    }
  };

  const handleCopyCaption = () => {
    if (!caption) return;
    navigator.clipboard.writeText(caption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const handleSavePublication = async () => {
    setSaving(true);
    setMsg(null);

    // URL format checks
    if (instagramUrl.trim()) {
      try {
        new URL(instagramUrl.trim());
      } catch (e) {
        setMsg({ type: 'error', text: 'Invalid Instagram URL format.' });
        setSaving(false);
        return;
      }
    }

    if (linkedinUrl.trim()) {
      try {
        new URL(linkedinUrl.trim());
      } catch (e) {
        setMsg({ type: 'error', text: 'Invalid LinkedIn URL format.' });
        setSaving(false);
        return;
      }
    }

    try {
      const res = await fetch('/api/social-media/publications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          caption,
          instagramUrl: instagramUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
          instagramPosted: isIgActive,
          linkedinPosted: isLinkedinActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: 'error', text: data.error || 'Failed to save publication.' });
        setSaving(false);
        return;
      }

      setMsg({ type: 'success', text: 'Social media publication saved successfully!' });
      setSaving(false);
      if (onSaved) onSaved();
    } catch (err) {
      setMsg({ type: 'error', text: 'Connection error while saving publication.' });
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-end sm:items-center justify-center p-0 sm:p-5 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Publishing workspace">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden sm:my-auto">
        {/* WORKSPACE TOP BAR */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-400/10 flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5 text-brand-700 dark:text-brand-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800">
                  Publishing workspace
                </span>
                <span className="text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Fully approved
                </span>
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
                {event.name}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 shrink-0 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* WORKSPACE CONTENT BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {msg && (
            <div
              className={`p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
                msg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
              }`}
            >
              {msg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              )}
              <span>{msg.text}</span>
            </div>
          )}

          {/* TWO-COLUMN LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT COLUMN: EVENT DETAILS & APPROVAL PROOF (5 COLS) */}
            <div className="lg:col-span-5 space-y-5">
              {/* Event Metadata Card */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3 text-sm">
                <div className="font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center justify-between">
                  <span>Structured Event Facts</span>
                  <span className="bg-slate-100 text-slate-700 font-medium text-xs px-2.5 py-1 rounded-full border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                    {event.category}
                  </span>
                </div>

                <div className="space-y-2 text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-brand-600 dark:text-brand-300 shrink-0" />
                    <span>
                      {new Date(event.dateTime).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-brand-600 dark:text-brand-300 shrink-0" />
                    <span>{event.venue}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-brand-600 dark:text-brand-300 shrink-0" />
                    <span>{event.createdBy?.department || 'School of Computer Science & Technology'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-brand-600 dark:text-brand-300 shrink-0" />
                    <span>Target Audience: {event.expectedAudience}</span>
                  </div>

                  {event.chiefGuest && (
                    <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                      <span className="font-semibold text-slate-900 dark:text-white">Chief Guest:</span>{' '}
                      {formatChiefGuest(event.chiefGuest)}
                    </div>
                  )}

                  {dignitaries.length > 0 && (
                    <div className="pt-1">
                      <span className="font-semibold text-slate-900 dark:text-white block mb-1">Dignitaries:</span>
                      <ul className="space-y-1 list-disc list-inside text-xs text-slate-600 dark:text-slate-400">
                        {dignitaries.map((d, idx) => (
                          <li key={idx}>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{d.name}</span> ({d.designation}, {d.organisation})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {event.specialInstructions && (
                    <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 italic bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800">
                      "{event.specialInstructions}"
                    </div>
                  )}
                </div>
              </div>

              {/* Completed Approval Chain Proof */}
              <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-2.5 text-xs">
                <div className="font-semibold text-emerald-900 dark:text-emerald-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Departmental Approval Chain
                  </span>
                  <span className="text-xs bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                    COMPLETE
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <div className="font-semibold text-slate-900 dark:text-white">Dean</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <Check className="w-3 h-3" /> Approved
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <div className="font-semibold text-slate-900 dark:text-white">HOD</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <Check className="w-3 h-3" /> Approved
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <div className="font-semibold text-slate-900 dark:text-white">Coordinator</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                      <Check className="w-3 h-3" /> Approved
                    </div>
                  </div>
                </div>
              </div>

              {/* Final Reel Media Card */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-brand-600 dark:text-brand-300" /> Approved final reel
                </div>

                {finalReel ? (
                  <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-slate-800 dark:text-slate-200 font-semibold truncate">
                      <span className="truncate">{finalReel.fileName}</span>
                      <span className="text-xs bg-brand-50 dark:bg-brand-400/10 text-brand-800 dark:text-brand-300 font-medium px-2 py-0.5 rounded-full">
                        FINAL_REEL
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Path: <span className="font-mono text-xs">{finalReel.drivePath || 'KJIT/FinalReel.mp4'}</span>
                    </p>

                    <div className="pt-1">
                      <a
                        href={finalReel.fileId.startsWith('http') ? finalReel.fileId : `https://drive.google.com/file/d/${finalReel.fileId}/view`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View/Download Approved Reel
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 text-slate-400 italic text-center">No final reel file reference attached.</div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: AI CAPTION GENERATOR & PUBLISHING CONTROLS (7 COLS) */}
            <div className="lg:col-span-7 space-y-5">
              {/* AI Caption Generator Box */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-300" /> AI caption draft
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Generates caption strictly from database verified facts without hallucinating unverified info.
                    </p>
                  </div>

                  <button
                    onClick={handleGenerateCaption}
                    disabled={generatingCaption}
                    className="px-4 min-h-[44px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${generatingCaption ? 'animate-spin' : ''}`} />
                    {generatingCaption ? 'Generating Caption...' : 'Generate AI Caption'}
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Reel Caption (Editable before saving)
                    </label>

                    {caption && (
                      <button
                        onClick={handleCopyCaption}
                        className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline flex items-center gap-1 min-h-[36px]"
                      >
                        {copiedCaption ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedCaption ? 'Copied!' : 'Copy to Clipboard'}
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={7}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Click 'Generate AI Caption' or type/paste your approved social media caption here..."
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none font-sans leading-relaxed"
                  />
                </div>

                {aiInfo && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1">
                    <span>Provider: <strong className="uppercase">{aiInfo.provider}</strong></span>
                    <span>{aiInfo.isAi ? '✓ Generated via Gemini AI API' : '✓ Grounded in Verified DB Facts'}</span>
                  </div>
                )}
              </div>

              {/* Social Media Posting Section */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-brand-600 dark:text-brand-300" /> Publishing status
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Post manually to Instagram / LinkedIn and record published URLs.
                    </p>
                  </div>

                  {/* Derived Status Badge */}
                  <div>
                    {currentDerivedStatus === 'PUBLISHED' && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
                        PUBLISHED (Both)
                      </span>
                    )}
                    {currentDerivedStatus === 'PARTIALLY_POSTED' && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                        PARTIALLY POSTED (1 Platform)
                      </span>
                    )}
                    {currentDerivedStatus === 'AWAITING_SOCIAL_MEDIA' && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                        AWAITING POSTING
                      </span>
                    )}
                  </div>
                </div>

                {/* Platform 1: Instagram */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 min-h-[40px] text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer">
                      <Instagram className="w-4 h-4 text-brand-600 dark:text-brand-300 shrink-0" />
                      <input
                        type="checkbox"
                        checked={isIgActive}
                        onChange={(e) => setInstagramPosted(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-600 dark:focus:ring-brand-400"
                      />
                      <span>Posted to Instagram</span>
                    </label>

                    <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                      {isIgActive ? '✓ Posted' : 'Not posted'}
                    </span>
                  </div>

                  <input
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => {
                      setInstagramUrl(e.target.value);
                      if (e.target.value.trim().length > 0) setInstagramPosted(true);
                    }}
                    placeholder="Paste Instagram Reel URL (e.g. https://www.instagram.com/reel/...)"
                    className="w-full px-3 py-3 min-h-[48px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none focus:outline-none font-mono"
                  />
                </div>

                {/* Platform 2: LinkedIn */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 min-h-[40px] text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer">
                      <Linkedin className="w-4 h-4 text-brand-600 dark:text-brand-300 shrink-0" />
                      <input
                        type="checkbox"
                        checked={isLinkedinActive}
                        onChange={(e) => setLinkedinPosted(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-600 dark:focus:ring-brand-400"
                      />
                      <span>Posted to LinkedIn</span>
                    </label>

                    <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                      {isLinkedinActive ? '✓ Posted' : 'Not posted'}
                    </span>
                  </div>

                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => {
                      setLinkedinUrl(e.target.value);
                      if (e.target.value.trim().length > 0) setLinkedinPosted(true);
                    }}
                    placeholder="Paste LinkedIn Post URL (e.g. https://www.linkedin.com/posts/...)"
                    className="w-full px-3 py-3 min-h-[48px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none focus:outline-none font-mono"
                  />
                </div>

                {/* Action Button Bar */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleSavePublication}
                    disabled={saving}
                    className="px-6 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-2 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving Publication...' : 'Save Publication'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
