import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  Briefcase,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  formatDate,
} from '../constants/applicationOptions';

const ApplicationsPage = () => {
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'All') params.status = statusFilter;
      if (jobTypeFilter !== 'All') params.jobType = jobTypeFilter;
      if (sortBy) params.sort = sortBy;

      const { data } = await api.get('/applications', { params });
      setApplications(data.applications || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to fetch applications.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, jobTypeFilter, sortBy, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  const handleQuickStatusChange = async (appId, nextStatus) => {
    try {
      const { data } = await api.put(`/applications/${appId}`, { status: nextStatus });
      setApplications((prev) =>
        prev.map((item) => (item._id === appId ? data.application : item))
      );
      showToast(`Status updated to ${nextStatus}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update status.'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/applications/${deleteTarget._id}`);
      setApplications((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );
      showToast(`Deleted application for ${deleteTarget.companyName}`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || jobTypeFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortBy('newest');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Applications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search, filter, and manage all your job applications in one place.
          </p>
        </div>

        <Link
          to="/applications/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Application
        </Link>
      </div>

      {/* Search, Filters & Sort Controls */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company name or job role..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Job Type Filter */}
          <div className="md:col-span-3">
            <select
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              aria-label="Filter by job type"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Job Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-3">
            <div className="relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort applications"
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="newest">Date: Newest First</option>
                <option value="oldest">Date: Oldest First</option>
                <option value="company">Company: A to Z</option>
                <option value="interview">Interview Date</option>
              </select>
            </div>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {['All', ...APPLICATION_STATUSES].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto text-xs font-semibold text-blue-600 hover:text-purple-600"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            hasActiveFilters
              ? 'No matching applications found'
              : 'No job applications added yet'
          }
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords or clearing your status filters.'
              : 'Start tracking your job hunt by adding your first application.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200"
              >
                Clear All Filters
              </button>
            ) : (
              <Link
                to="/applications/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="w-4 h-4" />
                Add Application
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {/* Desktop Table View */}
          <div className="hidden lg:block card-surface overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Company &amp; Role</th>
                  <th className="py-3.5 px-4">Type &amp; Location</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4">Salary</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((app) => (
                  <tr
                    key={app._id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <Link
                        to={`/applications/${app._id}`}
                        className="font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {app.companyName}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">{app.jobRole}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {app.jobType}
                      </span>
                      {app.location && (
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {app.location}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-600 text-xs font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(app.applicationDate)}
                      </div>
                      {app.interviewDate && (
                        <p className="text-[11px] text-purple-600 mt-1 font-medium">
                          Interview: {formatDate(app.interviewDate)}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium text-xs">
                      {app.salary || '—'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={app.status} size="sm" />
                        <select
                          aria-label={`Change status for ${app.companyName}`}
                          value={app.status}
                          onChange={(e) =>
                            handleQuickStatusChange(app._id, e.target.value)
                          }
                          className="text-xs rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 focus:outline-none focus:border-blue-500"
                        >
                          {APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/applications/${app._id}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/applications/${app._id}/edit`}
                          className="p-2 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                          title="Edit Application"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
            {applications.map((app) => (
              <div key={app._id} className="card-surface p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/applications/${app._id}`}
                      className="text-base font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {app.companyName}
                    </Link>
                    <p className="text-sm text-slate-600">{app.jobRole}</p>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                    {app.jobType}
                  </span>
                  {app.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {app.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(app.applicationDate)}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <select
                    aria-label={`Change status for ${app.companyName}`}
                    value={app.status}
                    onChange={(e) =>
                      handleQuickStatusChange(app._id, e.target.value)
                    }
                    className="text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/applications/${app._id}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/applications/${app._id}/edit`}
                      className="p-2 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(app)}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete your application for ${deleteTarget.jobRole} at ${deleteTarget.companyName}? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ApplicationsPage;
