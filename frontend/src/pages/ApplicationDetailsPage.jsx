import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  Pencil,
  Trash2,
  FileText,
  StickyNote,
  Layers,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { APPLICATION_STATUSES, formatDate } from '../constants/applicationOptions';

const ApplicationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/applications/${id}`);
        setApplication(data.application);
      } catch (err) {
        setError(extractErrorMessage(err, 'Unable to load application details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleStatusChange = async (nextStatus) => {
    try {
      setUpdatingStatus(true);
      const { data } = await api.put(`/applications/${id}`, { status: nextStatus });
      setApplication(data.application);
      showToast(`Application status updated to ${nextStatus}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update status.'), 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/applications/${id}`);
      showToast('Application deleted successfully');
      navigate('/applications', { replace: true });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (error || !application) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applications
        </Link>
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-sm text-rose-700">
          {error || 'Job application not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applications
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/applications/${application._id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="card-surface p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                {application.companyName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {application.jobRole}
                </h1>
                <p className="text-sm font-medium text-slate-600 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {application.companyName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                {application.jobType}
              </span>
              {application.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {application.location}
                </span>
              )}
              {application.salary && (
                <span className="inline-flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  {application.salary}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Applied {formatDate(application.applicationDate)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <StatusBadge status={application.status} />
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-500">
                Update stage:
              </label>
              <select
                value={application.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {(application.interviewDate || application.interviewTime) && (
          <div className="mt-6 rounded-xl bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white text-purple-600 flex items-center justify-center shadow-sm">
                <Clock className="w-[18px] h-[18px]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
                  Scheduled Interview
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {formatDate(application.interviewDate)}
                  {application.interviewTime ? ` at ${application.interviewTime}` : ''}
                </p>
              </div>
            </div>
            <Link
              to="/interviews"
              className="text-xs font-semibold text-purple-700 hover:underline"
            >
              Open Interview Tracker &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Job Description */}
          <div className="card-surface p-6">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-blue-600" />
              Job Description
            </h2>
            {application.description ? (
              <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                {application.description}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">
                No job description saved for this application.
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="card-surface p-6">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <StickyNote className="w-4 h-4 text-amber-500" />
              Personal Notes
            </h2>
            {application.notes ? (
              <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                {application.notes}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">
                No notes recorded yet. Click Edit to add referral details or prep notes.
              </p>
            )}
          </div>
        </div>

        {/* Interview Rounds Timeline */}
        <div className="lg:col-span-5 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              Interview Rounds
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {application.interviewRounds?.length || 0}
            </span>
          </div>

          {!application.interviewRounds || application.interviewRounds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
              <p className="text-sm font-medium text-slate-600">
                No interview rounds logged
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Edit this application or visit Interviews to log individual rounds.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {application.interviewRounds.map((round, idx) => (
                <div
                  key={round._id || idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {round.roundName}
                    </p>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {round.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {round.date && <span>{formatDate(round.date)}</span>}
                    {round.time && <span>{round.time}</span>}
                    <span>{round.mode}</span>
                  </div>
                  {round.notes && (
                    <p className="text-xs text-slate-600 pt-1">{round.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Application"
        message={`Are you sure you want to permanently remove your ${application.jobRole} application at ${application.companyName}?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};

export default ApplicationDetailsPage;
