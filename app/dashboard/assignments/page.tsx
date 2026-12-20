'use client';

import React, { useEffect, useState } from 'react';
import { Users, UserPlus, CheckCircle2, Trash2, ArrowLeft, ShieldCheck, Film, Camera, AlertCircle, Plus, X } from 'lucide-react';
import Link from 'next/link';

interface MediaMember {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface EventItem {
  id: string;
  name: string;
  category: string;
  dateTime: string;
  status: string;
  assignments: { id: string; roleInEvent: string; user: { id: string; name: string } }[];
}

export default function TeamAssignmentsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [mediaMembers, setMediaMembers] = useState<MediaMember[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Assignment form state for selected event
  const [assignmentsList, setAssignmentsList] = useState<
    { userId: string; roleInEvent: 'PHOTOGRAPHER' | 'VIDEOGRAPHER' | 'EDITOR' }[]
  >([]);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // "Register New Person" Modal state
  const [showNewUserModal, setShowNewUserModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberEventRole, setNewMemberEventRole] = useState<'PHOTOGRAPHER' | 'VIDEOGRAPHER' | 'EDITOR'>('PHOTOGRAPHER');
  const [creatingUser, setCreatingUser] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchStaffDirectory = () => {
    fetch('/api/directory')
      .then((res) => res.json())
      .then((data) => {
        if (data.users) {
          const members = data.users.filter((u: any) =>
            ['MEDIA_HEAD', 'MEDIA_MEMBER'].includes(u.role)
          );
          setMediaMembers(members.length > 0 ? members : data.users);
        }
      })
      .catch((err) => {
        console.error('Directory fetch error:', err);
      });
  };

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (data.events) {
          setEvents(data.events);
          if (data.events.length > 0) {
            setSelectedEventId(data.events[0].id);
          }
        }
        setLoading(false);
      });

    fetchStaffDirectory();
  }, []);

  const selectedEvent = events.find((e) => e.id === selectedEventId);

  useEffect(() => {
    if (selectedEvent) {
      const initial = selectedEvent.assignments.map((a) => ({
        userId: a.user.id,
        roleInEvent: a.roleInEvent as any,
      }));
      setAssignmentsList(initial);
    }
  }, [selectedEventId, events]);

  const addAssignmentRow = () => {
    const defaultUserId = mediaMembers.length > 0 ? mediaMembers[0].id : '';
    setAssignmentsList([
      ...assignmentsList,
      { userId: defaultUserId, roleInEvent: 'PHOTOGRAPHER' },
    ]);
  };

  const removeAssignmentRow = (idx: number) => {
    setAssignmentsList(assignmentsList.filter((_, i) => i !== idx));
  };

  const updateAssignment = (idx: number, field: string, value: string) => {
    const copy = [...assignmentsList];
    (copy[idx] as any)[field] = value;
    setAssignmentsList(copy);
  };

  const handleRegisterNewMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    setModalError('');

    try {
      const res = await fetch('/api/assignments/add-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newMemberName,
          email: newMemberEmail,
          role: 'MEDIA_MEMBER',
          department: 'Department of Media & Communication',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || 'Failed to register member');
        setCreatingUser(false);
        return;
      }

      const createdUser = data.user;

      // Update media members list
      setMediaMembers((prev) => {
        if (prev.some((m) => m.id === createdUser.id)) return prev;
        return [...prev, createdUser];
      });

      // Automatically append newly registered member to assignments list with the selected event role
      setAssignmentsList((prev) => [
        ...prev,
        { userId: createdUser.id, roleInEvent: newMemberEventRole },
      ]);

      setMsg(`Registered ${createdUser.name} as ${newMemberEventRole} and added to assignment list!`);
      setNewMemberName('');
      setNewMemberEmail('');
      setNewMemberEventRole('PHOTOGRAPHER');
      setShowNewUserModal(false);
      setCreatingUser(false);
    } catch (err: any) {
      setModalError('Server connection error');
      setCreatingUser(false);
    }
  };

  const handleSaveAssignments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;

    // Filter out rows where userId is blank
    const validPayload = assignmentsList.filter((a) => a.userId && a.userId.trim() !== '');

    if (validPayload.length === 0 && assignmentsList.length > 0) {
      setError('Please select a valid media team staff member for each row.');
      return;
    }

    setSaving(true);
    setMsg('');
    setError('');

    try {
      const res = await fetch(`/api/events/${selectedEventId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignments: validPayload }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save assignments');
        setSaving(false);
        return;
      }

      setMsg('Media team assignments updated successfully!');
      setSaving(false);

      // Refresh events
      fetch('/api/events')
        .then((res) => res.json())
        .then((d) => {
          if (d.events) setEvents(d.events);
        });
    } catch (err: any) {
      setError('Server connection error');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to overview
        </Link>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-50 font-serif">
          Team assignments
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
          Choose who covers each event, and name one Editor to compile the final reel.
        </p>
      </div>

      {msg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm p-3.5 rounded-xl flex items-center gap-2" role="status">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3.5 rounded-xl flex items-center gap-2" role="alert">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 space-y-6">
        {/* Select Target Event */}
        {events.length === 0 ? (
          <div className="p-10 text-center space-y-3 bg-[radial-gradient(#93A39D_1px,transparent_1px)] [background-size:20px_20px]">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-400/10 text-brand-700 dark:text-brand-300 flex items-center justify-center mx-auto"><Users className="w-7 h-7" /></div>
            <p className="text-base font-medium text-slate-800 dark:text-slate-200">No events to assign yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Your department hasn't registered any events.</p>
            <Link
              href="/dashboard/events/new"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200"
            >
              Register your first event
            </Link>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Event
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
            >
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name} ({new Date(evt.dateTime).toLocaleDateString()}) — [{evt.status}]
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedEvent && (
          <form onSubmit={handleSaveAssignments} className="space-y-6 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-3">
              <div>
                <h2 className="font-serif text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Crew for {selectedEvent.name}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Name at least one Editor to compile and upload the final reel for approval.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewUserModal(true)}
                  className="min-h-[44px] px-4 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl transition-colors duration-200 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> New person
                </button>

                <button
                  type="button"
                  onClick={addAssignmentRow}
                  className="min-h-[44px] px-4 bg-brand-50 dark:bg-brand-400/10 hover:bg-brand-100 dark:hover:bg-brand-400/20 text-brand-800 dark:text-brand-300 border border-brand-200 dark:border-brand-800 font-medium text-sm rounded-xl flex items-center gap-1.5 transition-colors duration-200"
                >
                  <UserPlus className="w-4 h-4" /> Add crew member
                </button>
              </div>
            </div>

            {assignmentsList.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl space-y-3">
                <p>No one is assigned yet.</p>
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    type="button"
                    onClick={addAssignmentRow}
                    className="min-h-[44px] px-4 bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 inline-flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" /> Choose existing member
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowNewUserModal(true)}
                    className="min-h-[44px] px-4 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl transition-colors duration-200 inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Register new person
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {assignmentsList.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <div className="flex-1 w-full">
                      <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                        Team member
                      </label>
                      <select
                        value={item.userId}
                        onChange={(e) => updateAssignment(idx, 'userId', e.target.value)}
                        className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                      >
                        {mediaMembers.length === 0 ? (
                          <option value="">No media staff found</option>
                        ) : (
                          mediaMembers.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.email}) [{m.role}]
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="w-full sm:w-48">
                      <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                        Role in event
                      </label>
                      <select
                        value={item.roleInEvent}
                        onChange={(e) => updateAssignment(idx, 'roleInEvent', e.target.value)}
                        className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                      >
                        <option value="PHOTOGRAPHER">PHOTOGRAPHER</option>
                        <option value="VIDEOGRAPHER">VIDEOGRAPHER</option>
                        <option value="EDITOR">EDITOR (Final Reel)</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAssignmentRow(idx)}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors sm:self-end self-end"
                      title="Remove assignment" aria-label="Remove assignment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto justify-center px-6 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 flex items-center gap-2 disabled:opacity-60"
              >
                <Users className="w-4 h-4" />
                {saving ? 'Saving…' : 'Save assignments'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Modal: Register New Person */}
      {showNewUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Register new person">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-600 dark:text-brand-300" />
                Register new person
              </h3>
              <button
                onClick={() => setShowNewUserModal(false)}
                aria-label="Close"
                className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-xl" role="alert">
                {modalError}
              </div>
            )}

            <form onSubmit={handleRegisterNewMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Full name <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                  placeholder="e.g. Alex Morgan"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Institutional email <span className="text-red-600 dark:text-red-400" aria-hidden="true">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                  placeholder="alex@kristujayanti.edu.in"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role in event</label>
                <select
                  value={newMemberEventRole}
                  onChange={(e) => setNewMemberEventRole(e.target.value as any)}
                  className="w-full px-3.5 py-3 min-h-[48px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-600/20 dark:focus:ring-brand-400/25 focus:border-brand-600 dark:focus:border-brand-400 focus:outline-none"
                >
                  <option value="PHOTOGRAPHER">PHOTOGRAPHER</option>
                  <option value="VIDEOGRAPHER">VIDEOGRAPHER</option>
                  <option value="EDITOR">EDITOR</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewUserModal(false)}
                  className="px-5 min-h-[48px] border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-5 min-h-[48px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-400 dark:hover:bg-brand-300 text-white dark:text-slate-950 font-semibold text-sm rounded-xl transition-colors duration-200 disabled:opacity-60"
                >
                  {creatingUser ? 'Registering…' : 'Register & add to event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
