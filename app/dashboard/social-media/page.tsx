'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Share2,
  CheckCircle2,
  Clock,
  Instagram,
  Linkedin,
  Video,
  Sparkles,
  Calendar,
  MapPin,
  Building2,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Search,
  Filter,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import SocialMediaWorkspace, { ApprovedEvent } from '@/components/SocialMediaWorkspace';

export default function SocialMediaDashboardPage() {
  const [events, setEvents] = useState<ApprovedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'AWAITING' | 'PARTIAL' | 'PUBLISHED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<ApprovedEvent | null>(null);

  const fetchApprovedReels = () => {
    setLoading(true);
    fetch('/api/social-media/reels')
      .then((res) => res.json())
      .then((data) => {
        if (data.events) {
          setEvents(data.events);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchApprovedReels();
  }, []);

  // Compute stat metrics
  const awaitingCount = events.filter(
    (e) => !e.socialMediaPublication || e.socialMediaPublication.status === 'AWAITING_SOCIAL_MEDIA'
  ).length;

  const partialCount = events.filter(
    (e) => e.socialMediaPublication?.status === 'PARTIALLY_POSTED'
  ).length;

  const publishedCount = events.filter(
    (e) => e.socialMediaPublication?.status === 'PUBLISHED'
  ).length;

  // Filter & Search logic
  const filteredEvents = events.filter((evt) => {
    const pubStatus = evt.socialMediaPublication?.status || 'AWAITING_SOCIAL_MEDIA';

    if (activeFilter === 'AWAITING' && pubStatus !== 'AWAITING_SOCIAL_MEDIA') return false;
    if (activeFilter === 'PARTIAL' && pubStatus !== 'PARTIALLY_POSTED') return false;
    if (activeFilter === 'PUBLISHED' && pubStatus !== 'PUBLISHED') return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = evt.name.toLowerCase().includes(q);
      const matchCategory = evt.category.toLowerCase().includes(q);
      const matchVenue = evt.venue.toLowerCase().includes(q);
      const matchDept = (evt.createdBy?.department || '').toLowerCase().includes(q);
      return matchName || matchCategory || matchVenue || matchDept;
    }

    return true;
  });

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50">
            Social media desk
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Open approved reels, draft a caption with AI, and publish to the official Instagram and LinkedIn channels.
          </p>
        </div>
        <span className="self-start md:self-auto text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
          Social Media Handler
        </span>
      </div>

      {/* STATISTIC METRIC CARDS */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-sans text-sm font-semibold text-slate-900 dark:text-slate-100">
            At a glance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <StatCard
            title="Awaiting posting"
            value={loading ? '…' : awaitingCount}
            subtitle="Fully approved reels pending publication"
            icon={Clock}
            colorVariant="amber"
          />
          <StatCard
            title="Partially posted"
            value={loading ? '…' : partialCount}
            subtitle="Posted to 1 platform (IG or LinkedIn)"
            icon={Share2}
            colorVariant="navy"
          />
          <StatCard
            title="Published"
            value={loading ? '…' : publishedCount}
            subtitle="Posted to both Instagram & LinkedIn"
            icon={CheckCircle2}
            colorVariant="emerald"
          />
        </div>
      </div>

      {/* APPROVED REELS SECTION */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* FILTER & SEARCH TOOLBAR */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-900">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="font-serif text-xl">Approved reels</span>
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400 tabular-nums">({filteredEvents.length})</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Only events with Dean, HOD and Programme Coordinator approvals all complete.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events"
                className="pl-10 pr-3 min-h-[44px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 w-full sm:w-56 font-medium"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
              <button
                onClick={() => setActiveFilter('ALL')}
                className={`px-3 min-h-[36px] text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap ${
                  activeFilter === 'ALL'
                    ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveFilter('AWAITING')}
                className={`px-3 min-h-[36px] text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap ${
                  activeFilter === 'AWAITING'
                    ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Awaiting
              </button>
              <button
                onClick={() => setActiveFilter('PARTIAL')}
                className={`px-3 min-h-[36px] text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap ${
                  activeFilter === 'PARTIAL'
                    ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Partial
              </button>
              <button
                onClick={() => setActiveFilter('PUBLISHED')}
                className={`px-3 min-h-[36px] text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap ${
                  activeFilter === 'PUBLISHED'
                    ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Published
              </button>
            </div>
          </div>
        </div>

        {/* CONTENT GRID / TABLE */}
        {loading ? (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true" aria-label="Loading approved reels">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-[radial-gradient(#93A39D_1px,transparent_1px)] [background-size:20px_20px]">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-400/10 flex items-center justify-center mx-auto text-brand-700 dark:text-brand-300">
              <Share2 className="w-7 h-7" />
            </div>
            <p className="text-base font-medium text-slate-800 dark:text-slate-200">
              No approved reels match this filter
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Reels appear here once the Dean, HOD and Programme Coordinator have all approved.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 p-5">
            {filteredEvents.map((evt) => {
              const pub = evt.socialMediaPublication;
              const pubStatus = pub?.status || 'AWAITING_SOCIAL_MEDIA';
              const finalReel = evt.mediaAssets.find((m) => m.fileType === 'FINAL_REEL') || evt.mediaAssets[0];

              return (
                <div
                  key={evt.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-600 dark:hover:border-brand-400 rounded-2xl p-5 transition-colors duration-200 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Header Badges */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                        {evt.category}
                      </span>

                      {pubStatus === 'PUBLISHED' && (
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                          Published
                        </span>
                      )}
                      {pubStatus === 'PARTIALLY_POSTED' && (
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                          Partially posted
                        </span>
                      )}
                      {pubStatus === 'AWAITING_SOCIAL_MEDIA' && (
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-clay-50 text-clay-800 border border-clay-200 dark:bg-clay-950/30 dark:text-clay-300 dark:border-clay-800">
                          Awaiting posting
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors line-clamp-2">
                      {evt.name}
                    </h3>

                    {/* Metadata Summary */}
                    <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>
                          {new Date(evt.dateTime).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{evt.createdBy?.department || 'CS Dept'}</span>
                      </div>
                    </div>

                    {/* Approval Chain Badge */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-emerald-700 dark:text-emerald-300 font-medium flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" /> All 3 approved
                      </span>
                      <span className="text-slate-400">Dean • HOD • Coord</span>
                    </div>

                    {/* Published URL Links Preview */}
                    {(pub?.instagramUrl || pub?.linkedinUrl) && (
                      <div className="space-y-1 pt-1 text-sm">
                        {pub.instagramUrl && (
                          <a
                            href={pub.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300 font-medium hover:underline truncate min-h-[32px]"
                          >
                            <Instagram className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Instagram Reel Link</span>
                            <ExternalLink className="w-3 h-3 shrink-0 ml-auto" />
                          </a>
                        )}

                        {pub.linkedinUrl && (
                          <a
                            href={pub.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300 font-medium hover:underline truncate min-h-[32px]"
                          >
                            <Linkedin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">LinkedIn Post Link</span>
                            <ExternalLink className="w-3 h-3 shrink-0 ml-auto" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Primary Action Button */}
                  <button
                    onClick={() => setSelectedEvent(evt)}
                    className="w-full mt-4 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <span>Open publishing workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* WORKSPACE MODAL OVERLAY */}
      {selectedEvent && (
        <SocialMediaWorkspace
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSaved={() => {
            fetchApprovedReels();
          }}
        />
      )}
    </div>
  );
}
