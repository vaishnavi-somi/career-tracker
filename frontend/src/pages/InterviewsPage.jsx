import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Clock,
  Layers,
  Pencil,
  Plus,
  Trash2,
  X,
  ExternalLink,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  APPLICATION_STATUSES,
  INTERVIEW_MODES,
  ROUND_STATUSES,
  formatDate,
  getDaysUntil,
  toInputDate,
} from '../constants/applicationOptions';

const InterviewsPage = () => {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingApp, setEditingApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    status: 'Interview',
    interviewDate: '',
    interviewTime: '',
    interviewRounds: [],
  });
  const [saving, setSaving] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/applications', {
        params: { sort: 'interview' },
      });
      setApplications(data.applications || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load interviews.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const { upcoming, otherInterviewApps, unscheduledApps } = useMemo(() => {
    const upcomingList = [];
    const pastOrOtherList = [];
    const unscheduledList = [];

    for (const app of applications) {
      const days = getDaysUntil(app.interviewDate);
      const hasInterviewMeta =
        Boolean(app.interviewDate) ||
        app.status === 'Interview' ||
        (app.interviewRounds && app.interviewRounds.length > 0);

      if (!hasInterviewMeta) {
        unscheduledList.push(app);
        continue;
      }

      if (days !== null && days >= 0 && app.status !== 'Rejected') {
        upcomingList.push(app);
      } else {
        pastOrOtherList.push(app);
      }
    }

    upcomingList.sort(
      (a, b) => new Date(a.interviewDate) - new Date(b.interviewDate)
    );

    return {
      upcoming: upcomingList,
      otherInterviewApps: pastOrOtherList,
      unscheduledApps: unscheduledList,
    };
  }, [applications]);

  const openUpdateModal = (app) => {
    setEditingApp(app);
    setInterviewForm({
      status: app.status,
      interviewDate: toInputDate(app.interviewDate) || '',
      interviewTime: app.interviewTime || '',
      interviewRounds: Array.isArray(app.interviewRounds)
        ? app.interviewRounds.map((round) => ({
            _id: round._id,
            roundName: round.roundName || '',
            date: toInputDate(round.date) || '',
            time: round.time || '',
            mode: round.mode || 'Online',
            status: round.status || 'Scheduled',
            notes: round.notes || '',
          }))
        : [],
    });
  };

  const addRound = () => {
    setInterviewForm((prev) => ({
      ...prev,
      interviewRounds: [
        ...prev.interviewRounds,
        {
          roundName: `Round ${prev.interviewRounds.length + 1}`,
          date: prev.interviewDate || '',
          time: prev.interviewTime || '',
          mode: 'Online',
          status: 'Scheduled',
          notes: '',
        },
      ],
    }));
  };

  const updateRound = (idx, field, value) => {
    setInterviewForm((prev) => ({
      ...prev,
      interviewRounds: prev.interviewRounds.map((r, i) =>
        i === idx ? { ...r, [field]: value } : r
      ),
    }));
  };

  const removeRound = (idx) => {
    setInterviewForm((prev) => ({
      ...prev,
      interviewRounds: prev.interviewRounds.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveInterview = async (e) => {
    e.preventDefault();
    if (!editingApp) return;

    const missingName = interviewForm.interviewRounds.some(
      (r) => !r.roundName.trim()
    );
    if (missingName) {
      showToast('Every interview round must have a round name.', 'error');
      return;
    }

    try {
      setSaving(true);
      const { data } = await api.put(`/applications/${editingApp._id}`, {
        status: interviewForm.status,
        interviewDate: interviewForm.interviewDate || null,
        interviewTime: interviewForm.interviewTime.trim(),
        interviewRounds: interviewForm.interviewRounds.map((r) => ({
          ...r,
          roundName: r.roundName.trim(),
          date: r.date || null,
          time: r.time.trim(),
          notes: r.notes.trim(),
        })),
      });

      setApplications((prev) =>
        prev.map((item) =>
          item._id === editingApp._id ? data.application : item
        )
      );
      showToast('Interview details updated successfully!');
      setEditingApp(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update interview.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading interview schedule..." />;
  }

  const renderInterviewCard = (app, highlighted = false) => {
    const days = getDaysUntil(app.interviewDate);
    const badgeText =
      days === 0
        ? 'Today'
        : days === 1
          ? 'Tomorrow'
          : days > 1
            ? `In ${days} days`
            : null;

    return (
      <div
        key={app._id}
        className={`rounded-2xl border p-5 transition-all ${
          highlighted
            ? 'bg-gradient-to-br from-white to-purple-50/50 border-purple-200 shadow-sm'
            : 'bg-white border-slate-200/80 shadow-sm'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {app.companyName}
              </h3>
              <StatusBadge status={app.status} size="sm" />
              {highlighted && badgeText && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-600 text-white">
                  {badgeText}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-0.5">{app.jobRole}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openUpdateModal(app)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              Update Interview
            </button>
            <Link
              to={`/applications/${app._id}`}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              title="View full application"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4 text-purple-600" />
            {app.interviewDate ? formatDate(app.interviewDate) : 'Date not set'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-600" />
            {app.interviewTime || 'Time not set'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-400" />
            {app.interviewRounds?.length || 0} round
            {(app.interviewRounds?.length || 0) === 1 ? '' : 's'} logged
          </span>
        </div>

        {app.interviewRounds && app.interviewRounds.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {app.interviewRounds.map((round, idx) => (
              <div
                key={round._id || idx}
                className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    {round.roundName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-600">
                    {round.status}
                  </span>
                </div>
                <p className="text-slate-500 mt-1">
                  {round.date ? formatDate(round.date) : 'No date'}
                  {round.time ? ` • ${round.time}` : ''} • {round.mode}
                </p>
                {round.notes && (
                  <p className="text-slate-600 mt-1 line-clamp-2">{round.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Interview Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track upcoming interview dates, times, and multi-round feedback.
          </p>
        </div>

        <Link
          to="/applications/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Application
        </Link>
      </div>

      {/* Upcoming Interviews */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Upcoming Interviews
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
            {upcoming.length}
          </span>
        </div>

        {upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming interviews scheduled"
            description="When you schedule an interview date on an application, it will be highlighted here."
          />
        ) : (
          <div className="space-y-4">
            {upcoming.map((app) => renderInterviewCard(app, true))}
          </div>
        )}
      </section>

      {/* Past or Interview-Stage Without Future Date */}
      {otherInterviewApps.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Interview History &amp; Active Rounds ({otherInterviewApps.length})
          </h2>
          <div className="space-y-4">
            {otherInterviewApps.map((app) => renderInterviewCard(app, false))}
          </div>
        </section>
      )}

      {/* Quick Schedule from Other Applications */}
      {unscheduledApps.length > 0 && (
        <section className="card-surface p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Schedule an Interview for Existing Applications
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any active application to add an interview date or round.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {unscheduledApps.map((app) => (
              <button
                key={app._id}
                type="button"
                onClick={() => openUpdateModal(app)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {app.companyName} — {app.jobRole}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Update Interview Modal */}
      {editingApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Update Interview — {editingApp.companyName}
                </h3>
                <p className="text-xs text-slate-500">{editingApp.jobRole}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveInterview}
              className="p-6 space-y-5 overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Application Status
                  </label>
                  <select
                    value={interviewForm.status}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Next Interview Date
                  </label>
                  <input
                    type="date"
                    value={interviewForm.interviewDate}
                    onChange={(e) =>
                      setInterviewForm((p) => ({
                        ...p,
                        interviewDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Interview Time
                  </label>
                  <input
                    type="time"
                    value={interviewForm.interviewTime}
                    onChange={(e) =>
                      setInterviewForm((p) => ({
                        ...p,
                        interviewTime: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Interview Rounds
                  </h4>
                  <button
                    type="button"
                    onClick={addRound}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Round
                  </button>
                </div>

                {interviewForm.interviewRounds.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
                    No rounds added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {interviewForm.interviewRounds.map((round, idx) => (
                      <div
                        key={round._id || idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-purple-700">
                            Round {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeRound(idx)}
                            className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={round.roundName}
                            onChange={(e) =>
                              updateRound(idx, 'roundName', e.target.value)
                            }
                            placeholder="Round Name *"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={round.mode}
                              onChange={(e) =>
                                updateRound(idx, 'mode', e.target.value)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
                            >
                              {INTERVIEW_MODES.map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                            <select
                              value={round.status}
                              onChange={(e) =>
                                updateRound(idx, 'status', e.target.value)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
                            >
                              {ROUND_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="date"
                            value={round.date}
                            onChange={(e) =>
                              updateRound(idx, 'date', e.target.value)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="time"
                            value={round.time}
                            onChange={(e) =>
                              updateRound(idx, 'time', e.target.value)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                        </div>

                        <input
                          type="text"
                          value={round.notes}
                          onChange={(e) =>
                            updateRound(idx, 'notes', e.target.value)
                          }
                          placeholder="Notes or feedback..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingApp(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewsPage;
