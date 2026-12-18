import { useState } from 'react';
import { Plus, Trash2, Calendar, Clock } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  INTERVIEW_MODES,
  ROUND_STATUSES,
  toInputDate,
} from '../constants/applicationOptions';

const buildInitialForm = (initialData) => ({
  companyName: initialData?.companyName || '',
  jobRole: initialData?.jobRole || '',
  location: initialData?.location || '',
  jobType: initialData?.jobType || 'Full-time',
  applicationDate:
    toInputDate(initialData?.applicationDate) || new Date().toISOString().split('T')[0],
  salary: initialData?.salary || '',
  status: initialData?.status || 'Applied',
  interviewDate: toInputDate(initialData?.interviewDate) || '',
  interviewTime: initialData?.interviewTime || '',
  description: initialData?.description || '',
  notes: initialData?.notes || '',
  interviewRounds: Array.isArray(initialData?.interviewRounds)
    ? initialData.interviewRounds.map((round) => ({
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

const ApplicationForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save Application',
}) => {
  const [form, setForm] = useState(() => buildInitialForm(initialData));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddRound = () => {
    setForm((prev) => ({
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

  const handleRoundChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      interviewRounds: prev.interviewRounds.map((round, idx) =>
        idx === index ? { ...round, [field]: value } : round
      ),
    }));
  };

  const handleRemoveRound = (index) => {
    setForm((prev) => ({
      ...prev,
      interviewRounds: prev.interviewRounds.filter((_, idx) => idx !== index),
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.companyName.trim()) {
      nextErrors.companyName = 'Company name is required';
    }
    if (!form.jobRole.trim()) {
      nextErrors.jobRole = 'Job role is required';
    }
    if (!form.applicationDate) {
      nextErrors.applicationDate = 'Application date is required';
    }

    const invalidRoundIndex = form.interviewRounds.findIndex(
      (round) => !round.roundName.trim()
    );
    if (invalidRoundIndex !== -1) {
      nextErrors.interviewRounds = `Round #${invalidRoundIndex + 1} needs a round name`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      ...form,
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      interviewDate: form.interviewDate || null,
      interviewTime: form.interviewTime.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
      interviewRounds: form.interviewRounds.map((round) => ({
        ...round,
        roundName: round.roundName.trim(),
        date: round.date || null,
        time: round.time.trim(),
        notes: round.notes.trim(),
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Core Job Details */}
      <div className="card-surface p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Job & Application Details
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Capture the role, compensation, and current recruitment stage
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="companyName"
              value={form.companyName}
              onChange={handleChange}
              placeholder="e.g., Google, Stripe, Razorpay"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.companyName
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-200 focus:border-blue-500'
              }`}
            />
            {errors.companyName && (
              <p className="mt-1 text-xs text-rose-600">{errors.companyName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Job Role <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="jobRole"
              value={form.jobRole}
              onChange={handleChange}
              placeholder="e.g., Software Engineer Intern, Full Stack Developer"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.jobRole
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-200 focus:border-blue-500'
              }`}
            />
            {errors.jobRole && (
              <p className="mt-1 text-xs text-rose-600">{errors.jobRole}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Job Location
            </label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Bengaluru, New York, Remote"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Job Type
            </label>
            <select
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Application Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              name="applicationDate"
              value={form.applicationDate}
              onChange={handleChange}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.applicationDate
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-200 focus:border-blue-500'
              }`}
            />
            {errors.applicationDate && (
              <p className="mt-1 text-xs text-rose-600">{errors.applicationDate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Salary / Package
            </label>
            <input
              type="text"
              name="salary"
              value={form.salary}
              onChange={handleChange}
              placeholder="e.g., $120,000/yr or 18 LPA"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Application Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Interview Date
                </span>
              </label>
              <input
                type="date"
                name="interviewDate"
                value={form.interviewDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Interview Time
                </span>
              </label>
              <input
                type="time"
                name="interviewTime"
                value={form.interviewTime}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Job Description
          </label>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Paste key responsibilities, tech stack, or requirements..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Personal Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            value={form.notes}
            onChange={handleChange}
            placeholder="Recruiter contact, referral details, preparation topics..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Interview Rounds Builder */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Interview Rounds
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Optional: track multi-stage rounds (Technical, System Design, HR)
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddRound}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Interview Round
          </button>
        </div>

        {errors.interviewRounds && (
          <p className="text-xs font-medium text-rose-600">{errors.interviewRounds}</p>
        )}

        {form.interviewRounds.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-sm text-slate-500">
            No interview rounds added yet. Click &ldquo;Add Interview Round&rdquo; to log rounds as you progress.
          </div>
        ) : (
          <div className="space-y-4">
            {form.interviewRounds.map((round, index) => (
              <div
                key={round._id || index}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                    Round {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRound(index)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Round Name *
                    </label>
                    <input
                      type="text"
                      value={round.roundName}
                      onChange={(e) =>
                        handleRoundChange(index, 'roundName', e.target.value)
                      }
                      placeholder="e.g., Technical Round 1"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={round.date}
                      onChange={(e) =>
                        handleRoundChange(index, 'date', e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Time
                    </label>
                    <input
                      type="time"
                      value={round.time}
                      onChange={(e) =>
                        handleRoundChange(index, 'time', e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Mode / Status
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={round.mode}
                        onChange={(e) =>
                          handleRoundChange(index, 'mode', e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs focus:outline-none focus:border-blue-500"
                      >
                        {INTERVIEW_MODES.map((mode) => (
                          <option key={mode} value={mode}>
                            {mode}
                          </option>
                        ))}
                      </select>
                      <select
                        value={round.status}
                        onChange={(e) =>
                          handleRoundChange(index, 'status', e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs focus:outline-none focus:border-blue-500"
                      >
                        {ROUND_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  value={round.notes}
                  onChange={(e) =>
                    handleRoundChange(index, 'notes', e.target.value)
                  }
                  placeholder="Round notes (interviewer name, topics covered, feedback...)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-sm transition-all disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ApplicationForm;
