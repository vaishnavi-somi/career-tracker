import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  CalendarClock,
  Award,
  XCircle,
  Plus,
  ArrowRight,
  Clock,
  MapPin,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import DashboardCharts from '../components/DashboardCharts';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatDate, getDaysUntil } from '../constants/applicationOptions';

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard/stats');
        setData(res.data);
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-rose-700 text-sm">
        {error}
      </div>
    );
  }

  const stats = data?.stats || {
    totalApplications: 0,
    appliedCount: 0,
    assessmentCount: 0,
    interviewCount: 0,
    interviewsScheduled: 0,
    selectedCount: 0,
    rejectedCount: 0,
  };

  const recentApplications = data?.recentApplications || [];
  const upcomingInterviews = data?.upcomingInterviews || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here&apos;s an overview of your job search pipeline and upcoming interviews.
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

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          subtitle={`${stats.assessmentCount} in assessment`}
          icon={Briefcase}
          accent="blue"
        />
        <StatCard
          title="Applied"
          value={stats.appliedCount}
          subtitle="Awaiting response"
          icon={Send}
          accent="indigo"
        />
        <StatCard
          title="Interviews Scheduled"
          value={stats.interviewsScheduled}
          subtitle={`${upcomingInterviews.length} upcoming dates`}
          icon={CalendarClock}
          accent="purple"
        />
        <StatCard
          title="Selected"
          value={stats.selectedCount}
          subtitle="Offers received"
          icon={Award}
          accent="emerald"
        />
        <StatCard
          title="Rejected"
          value={stats.rejectedCount}
          subtitle="Closed applications"
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Charts */}
      <DashboardCharts
        statusBreakdown={data?.statusBreakdown || []}
        jobTypeBreakdown={data?.jobTypeBreakdown || []}
        totalApplications={stats.totalApplications}
      />

      {/* Upcoming Interviews & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Highlighted Upcoming Interviews */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Interviews
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Next scheduled interview sessions
              </p>
            </div>
            <Link
              to="/interviews"
              className="text-xs font-semibold text-blue-600 hover:text-purple-600 inline-flex items-center gap-1"
            >
              Manage all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
              <CalendarClock className="w-8 h-8 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">
                No upcoming interviews scheduled
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Add an interview date to any application to see reminders here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((app) => {
                const daysUntil = getDaysUntil(app.interviewDate);
                const countdownText =
                  daysUntil === 0
                    ? 'Today'
                    : daysUntil === 1
                      ? 'Tomorrow'
                      : `In ${daysUntil} days`;

                return (
                  <Link
                    key={app._id}
                    to={`/applications/${app._id}`}
                    className="block rounded-xl border border-purple-200/80 bg-gradient-to-r from-purple-50/70 to-blue-50/50 p-4 hover:shadow-sm hover:border-purple-300 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {app.companyName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">{app.jobRole}</p>
                      </div>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-600 text-white">
                        {countdownText}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <CalendarClock className="w-3.5 h-3.5 text-purple-600" />
                        {formatDate(app.interviewDate)}
                      </span>
                      {app.interviewTime && (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-blue-600" />
                          {app.interviewTime}
                        </span>
                      )}
                      {app.interviewRounds?.length > 0 && (
                        <span className="text-[11px] font-medium text-purple-700 bg-white px-2 py-0.5 rounded-md border border-purple-100">
                          {app.interviewRounds.length} round
                          {app.interviewRounds.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="lg:col-span-7 card-surface p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Job Applications
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Your 5 most recently submitted applications
              </p>
            </div>
            <Link
              to="/applications"
              className="text-xs font-semibold text-blue-600 hover:text-purple-600 inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Start building your job search tracker by adding your first job or internship application."
              action={
                <Link
                  to="/applications/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Plus className="w-4 h-4" />
                  Add First Application
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {app.companyName}
                      </p>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {app.jobType}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{app.jobRole}</span>
                      {app.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {app.location}
                        </span>
                      )}
                      <span>Applied {formatDate(app.applicationDate)}</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={app.status} size="sm" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
