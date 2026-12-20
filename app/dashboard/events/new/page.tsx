'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  PlusCircle,
  Calendar,
  MapPin,
  Users,
  Award,
  FileText,
  Clock,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  ArrowRight,
  Building2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import {
  getMinDateTimeISTString,
  isPastIST,
  parseDateTimeIST,
  getISTDateOnlyString,
  isDeadlineEarlierThanEventDate,
  isDeadlineEarlierThanEventDateTime,
  formatDateTimeDisplayIST,
} from '@/lib/dateUtils';

interface Dignitary {
  name: string;
  designation: string;
  organisation: string;
}

export default function RegisterEventPage() {
  const router = useRouter();

  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user?.role === 'FACULTY') {
          setAuthorized(true);
        } else {
          setAuthorized(false);
          router.replace('/dashboard');
        }
      })
      .catch(() => {
        setAuthorized(false);
        router.replace('/dashboard');
      });
  }, [router]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Academic');
  const [dateTime, setDateTime] = useState('');
  const [venue, setVenue] = useState('');
  const [expectedAudience, setExpectedAudience] = useState('');
  const [chiefGuest, setChiefGuest] = useState({
    name: '',
    designation: '',
    organisation: '',
  });
  const [guestCount, setGuestCount] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [mediaDeadline, setMediaDeadline] = useState('');
  const [posterFile, setPosterFile] = useState<File | null>(null);

  const [dignitaries, setDignitaries] = useState<Dignitary[]>([
    { name: '', designation: '', organisation: '' },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const minDateTimeIST = getMinDateTimeISTString();

  // Dynamically compute the minimum selectable deadline date/time based on selected Event Date & Time
  const parsedEventDateTime = parseDateTimeIST(dateTime);
  const normalizedEventDateTime = parsedEventDateTime ? getMinDateTimeISTString(parsedEventDateTime) : '';
  const minDeadlineIST = normalizedEventDateTime
    ? normalizedEventDateTime > minDateTimeIST
      ? normalizedEventDateTime
      : minDateTimeIST
    : minDateTimeIST;

  const handleDateTimeChange = (val: string) => {
    setDateTime(val);
    if (error) setError('');
    if (val && mediaDeadline) {
      if (isDeadlineEarlierThanEventDateTime(val, mediaDeadline)) {
        setMediaDeadline('');
        setError('Media Submission Deadline was cleared because it cannot be earlier than the selected Event Date & Time. Please select a valid deadline equal to or later than the Event Date & Time.');
      }
    }
  };

  const steps = [
    { number: 1, title: 'Event Information', subtitle: 'Title & Category' },
    { number: 2, title: 'Schedule & Venue', subtitle: 'Date, Time & Location' },
    { number: 3, title: 'Audience Details', subtitle: 'Target Audience' },
    { number: 4, title: 'Visiting Guests', subtitle: 'Chief Guest & Dignitaries' },
    { number: 5, title: 'Media Requirements', subtitle: 'Coverage & Deadlines' },
    { number: 6, title: 'Review & Submit', subtitle: 'Final Authorization' },
  ];

  const addDignitaryRow = () => {
    setDignitaries([...dignitaries, { name: '', designation: '', organisation: '' }]);
  };

  const removeDignitaryRow = (index: number) => {
    if (dignitaries.length === 1) return;
    setDignitaries(dignitaries.filter((_, i) => i !== index));
  };

  const updateDignitary = (index: number, field: keyof Dignitary, value: string) => {
    const updated = [...dignitaries];
    updated[index][field] = value;
    setDignitaries(updated);
  };

  const validateStep = (stepNumber: number): boolean => {
    if (stepNumber === 1) {
      if (!name.trim()) {
        setError('Event Official Title / Name is required.');
        return false;
      }
    } else if (stepNumber === 2) {
      if (!dateTime) {
        setError('Event Date & Scheduled Start Time is required.');
        return false;
      }
      if (isPastIST(dateTime)) {
        setError('Event Date & Scheduled Start Time cannot be in the past (IST). Please select a current or future date and time.');
        return false;
      }
      if (!venue.trim()) {
        setError('Campus Venue / Auditorium is required.');
        return false;
      }
    } else if (stepNumber === 3) {
      if (!expectedAudience.trim()) {
        setError('Expected Audience Group & Capacity is required.');
        return false;
      }
    } else if (stepNumber === 5) {
      if (!mediaDeadline) {
        setError('Media Asset Submission Deadline is required.');
        return false;
      }
      if (isPastIST(mediaDeadline)) {
        setError('Media Asset Submission Deadline cannot be in the past (IST). Please select a current or future deadline.');
        return false;
      }
      if (dateTime && isDeadlineEarlierThanEventDateTime(dateTime, mediaDeadline)) {
        setError('Media Asset Submission Deadline cannot be earlier than the selected Event Date & Time.');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    setError('');
    if (!validateStep(activeStep)) return;
    setActiveStep((prev) => Math.min(6, prev + 1));
  };

  const handlePrevStep = () => {
    setError('');
    setActiveStep((prev) => Math.max(1, prev - 1));
  };

  const goToStep = (targetStep: number) => {
    if (targetStep < activeStep) {
      setError('');
      setActiveStep(targetStep);
      return;
    }
    for (let s = activeStep; s < targetStep; s++) {
      if (!validateStep(s)) return;
    }
    setError('');
    setActiveStep(targetStep);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    // Ensure all steps are valid consistently across the wizard
    for (let s = 1; s <= 5; s++) {
      if (!validateStep(s)) {
        setActiveStep(s);
        setSubmitting(false);
        return;
      }
    }

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category', category);
      formData.append('dateTime', dateTime);
      formData.append('venue', venue);
      formData.append('expectedAudience', expectedAudience);
      formData.append('dignitaries', JSON.stringify(dignitaries.filter((d) => d.name.trim() !== '')));
      formData.append('chiefGuest', JSON.stringify(chiefGuest));
      formData.append('guestCount', String(guestCount));
      formData.append('specialInstructions', specialInstructions);
      formData.append('mediaDeadline', mediaDeadline);
      if (posterFile) {
        formData.append('poster', posterFile);
      }

      const res = await fetch('/api/events', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to register event');
        setSubmitting(false);
        return;
      }

      router.push(`/dashboard/events/${data.event.id}`);
    } catch (err: any) {
      setError('Connection error');
      setSubmitting(false);
    }
  };

  if (authorized === null) {
    return <div className="p-12 text-center text-xs text-slate-400">Verifying authorization...</div>;
  }

  if (!authorized) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to overview
        </Link>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50 font-serif">
          Register a new event
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
          Guided 6-Step Institutional Registration Wizard for Academic Events & Media Coverage.
        </p>
      </div>

      {/* PHONE PROGRESS */}
      <div className="md:hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={activeStep} aria-label="Registration progress">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{steps[activeStep - 1]?.title}</span>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">Step {activeStep} of {steps.length}</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full rounded-full bg-brand-600 dark:bg-brand-400 transition-all duration-300 ease-out" style={{ width: `${(activeStep / steps.length) * 100}%` }} />
        </div>
      </div>

      {/* LAPTOP STEP INDICATOR */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 lg:p-5">
        <div className="flex items-center justify-between gap-1">
          {steps.map((step) => {
            const isDone = activeStep > step.number;
            const isCurrent = activeStep === step.number;

            return (
              <div
                key={step.number}
                onClick={() => goToStep(step.number)}
                className={`flex items-center gap-2.5 cursor-pointer p-2 rounded-xl transition-colors duration-200 ${
                  isCurrent ? 'bg-brand-50 dark:bg-brand-400/10 border border-brand-200 dark:border-brand-800' : 'border border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full font-semibold text-sm flex items-center justify-center shrink-0 ${
                    isDone
                      ? 'bg-brand-600 dark:bg-brand-400 text-white dark:text-slate-950'
                      : isCurrent
                      ? 'bg-brand-600 dark:bg-brand-400 text-white dark:text-slate-950 ring-4 ring-brand-100 dark:ring-brand-400/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-5 h-5" /> : `0${step.number}`}
                </div>

                <div className="hidden lg:block">
                  <div className={`text-sm font-medium ${isCurrent ? 'text-brand-700 dark:text-brand-300' : 'text-slate-700 dark:text-slate-300'}`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{step.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-sm p-4 rounded-2xl flex items-center gap-2" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* STEP FORM PANELS */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 lg:p-10 space-y-8">
        {/* STEP 1: EVENT INFORMATION */}
        {activeStep === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 1: Event Information</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Provide official title and select academic event classification</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Event Official Title / Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                  placeholder="e.g. National Symposium on Quantum Computing & Cyber Resilience"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Event Academic Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                >
                  <option value="Academic">Academic Seminar / Symposium</option>
                  <option value="Workshop">Technical Workshop / Hands-on Lab</option>
                  <option value="Conference">National / International Conference</option>
                  <option value="Cultural">Cultural Fest / Extra-Curricular</option>
                  <option value="Guest Lecture">Guest Lecture / Expert Talk</option>
                  <option value="Sports">Sports Meet / Tournament</option>
                  <option value="Extension">Community Extension / Outreach</option>
                  <option value="Executive">Executive Leadership Briefing</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SCHEDULE & VENUE */}
        {activeStep === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 2: Schedule & Venue</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Set date, scheduled start time, and campus venue location</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Event Date & Scheduled Start Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  min={minDateTimeIST}
                  value={dateTime}
                  onChange={(e) => handleDateTimeChange(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Campus Venue / Auditorium <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => {
                    setVenue(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                  placeholder="e.g. Main Auditorium, SKE Block, Kristu Jayanti Institute of Technology Campus"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: AUDIENCE */}
        {activeStep === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 3: Audience Details</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Define expected participant capacity and target audience group</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Expected Audience Group & Capacity <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={expectedAudience}
                onChange={(e) => {
                  setExpectedAudience(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                placeholder="e.g. 300 Final Year Computer Science Students & Research Scholars"
              />
            </div>
          </div>
        )}

        {/* STEP 4: GUESTS */}
        {activeStep === 4 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 4: Visiting Guests & Dignitaries</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Specify Chief Guests and fill visiting dignitaries table</p>
            </div>

            {/* Structured Chief Guest Fields */}
            <div className="space-y-4 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-brand-700 dark:text-brand-300">Chief Guest Details</h3>
                <span className="text-xs text-slate-400 font-medium">Structured Name, Designation & Organisation</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Chief Guest Name</label>
                  <input
                    type="text"
                    value={chiefGuest.name}
                    onChange={(e) => setChiefGuest({ ...chiefGuest, name: e.target.value })}
                    className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                    placeholder="e.g. Dr. K. Sivan"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Designation</label>
                  <input
                    type="text"
                    value={chiefGuest.designation}
                    onChange={(e) => setChiefGuest({ ...chiefGuest, designation: e.target.value })}
                    className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                    placeholder="e.g. Former Chairman"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Organization</label>
                  <input
                    type="text"
                    value={chiefGuest.organisation}
                    onChange={(e) => setChiefGuest({ ...chiefGuest, organisation: e.target.value })}
                    className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                    placeholder="e.g. ISRO"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Total External Visitors (Expected)</label>
              <input
                type="number"
                min={0}
                value={guestCount}
                onChange={(e) => setGuestCount(parseInt(e.target.value, 10))}
                className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Enter the estimated total number of external guests expected to attend this event. This is independent of the Chief Guest and Dignitaries details above.
              </p>
            </div>

            {/* Dignitaries Table */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Dignitaries Table
                </label>
                <button
                  type="button"
                  onClick={addDignitaryRow}
                  className="text-xs font-semibold text-brand-700 dark:text-brand-300 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-brand-700 dark:text-brand-300" /> Add Dignitary
                </button>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold text-xs">
                    <tr>
                      <th className="p-3">Dignitary Name</th>
                      <th className="p-3">Designation</th>
                      <th className="p-3">Organisation</th>
                      <th className="p-3 w-10 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {dignitaries.map((d, i) => (
                      <tr key={i}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={d.name}
                            onChange={(e) => updateDignitary(i, 'name', e.target.value)}
                            placeholder="Dr. Jane Smith"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={d.designation}
                            onChange={(e) => updateDignitary(i, 'designation', e.target.value)}
                            placeholder="VP Engineering"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={d.organisation}
                            onChange={(e) => updateDignitary(i, 'organisation', e.target.value)}
                            placeholder="Google India"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeDignitaryRow(i)}
                            className="text-slate-400 hover:text-red-600 dark:hover:text-red-300 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: MEDIA REQUIREMENTS */}
        {activeStep === 5 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 5: Media Coverage & Deadlines</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Set media asset submission deadline, optional event poster, and coverage instructions</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Media Asset Submission Deadline <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  min={minDeadlineIST}
                  value={mediaDeadline}
                  onChange={(e) => {
                    setMediaDeadline(e.target.value);
                    if (error) setError('');
                  }}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border ${
                    dateTime && mediaDeadline && isDeadlineEarlierThanEventDateTime(dateTime, mediaDeadline)
                      ? 'border-red-400 focus:ring-red-400'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-brand-600 dark:focus:ring-brand-400'
                  } rounded-2xl text-xs text-slate-900 font-bold focus:ring-2 focus:outline-none`}
                />
                {dateTime ? (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Minimum selectable deadline:{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {formatDateTimeDisplayIST(dateTime) || dateTime.replace('T', ' ')} IST
                    </span>{' '}
                    (must be equal to or later than the scheduled Event Date & Time).
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Please select an Event Date & Scheduled Start Time in Step 2 to set the minimum submission deadline.
                  </p>
                )}
                {dateTime && mediaDeadline && isDeadlineEarlierThanEventDateTime(dateTime, mediaDeadline) && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Deadline cannot be earlier than Event Date & Time (
                    {formatDateTimeDisplayIST(dateTime) || dateTime.replace('T', ' ')}).
                  </p>
                )}
              </div>

              {/* Optional Event Poster Upload Field */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Event Poster <span className="text-slate-400 font-normal">(Optional — image file)</span>
                </label>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-600 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setPosterFile(file);
                    }}
                    className="text-xs text-slate-700 dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-brand-600 file:text-white hover:file:bg-brand-700 file:cursor-pointer"
                  />
                  {posterFile && (
                    <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      {posterFile.name} ({(posterFile.size / 1024).toFixed(1)} KB)
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Special Coverage Instructions
                </label>
                <textarea
                  rows={4}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 font-medium focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                  placeholder="Detail key photo moments (Lamp lighting, Keynote address, Memento presentation) or 4K reel video requirements..."
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: REVIEW & SUBMIT */}
        {activeStep === 6 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-serif">Step 6: Review & Final Authorization</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Verify all information before creating event in system database</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-semibold text-xs block">Title</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{name || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-xs block">Category</span>
                  <span className="font-semibold text-brand-700 dark:text-brand-300">{category}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-xs block">Date & Time</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{dateTime || 'Not set'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-xs block">Venue</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{venue || 'Not set'}</span>
                </div>
                {chiefGuest.name && (
                  <div>
                    <span className="text-slate-400 font-semibold text-xs block">Chief Guest</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {chiefGuest.name}
                      {chiefGuest.designation || chiefGuest.organisation
                        ? ` (${[chiefGuest.designation, chiefGuest.organisation].filter(Boolean).join(', ')})`
                        : ''}
                    </span>
                  </div>
                )}
                {posterFile && (
                  <div>
                    <span className="text-slate-400 font-semibold text-xs block">Attached Poster</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">✓ {posterFile.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* WIZARD NAVIGATION CONTROLS */}
        <div className="sticky bottom-[60px] lg:static z-30 -mx-5 sm:-mx-8 lg:mx-0 px-5 sm:px-8 lg:px-0 py-3 lg:pt-6 lg:pb-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeStep === 1}
            onClick={handlePrevStep}
            className="px-5 min-h-[48px] border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
          >
            &larr; Back
          </button>

          {activeStep < 6 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 active:scale-[0.98] flex items-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="px-6 sm:px-8 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <PlusCircle className="w-4 h-4" />
              {submitting ? 'Registering…' : 'Submit registration'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
