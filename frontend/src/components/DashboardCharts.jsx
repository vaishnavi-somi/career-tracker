import { STATUS_STYLES } from '../constants/applicationOptions';

const JOB_TYPE_COLORS = {
  'Full-time': 'from-blue-500 to-indigo-600',
  Internship: 'from-purple-500 to-fuchsia-600',
  Remote: 'from-emerald-500 to-teal-600',
};

const DashboardCharts = ({ statusBreakdown = [], jobTypeBreakdown = [], totalApplications = 0 }) => {
  const maxStatusCount = Math.max(...statusBreakdown.map((item) => item.count), 1);

  // Build SVG donut segments
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const segments =
    totalApplications > 0
      ? statusBreakdown
          .filter((item) => item.count > 0)
          .map((item) => {
            const fraction = item.count / totalApplications;
            const dashLength = fraction * circumference;
            const offset = cumulativeOffset;
            cumulativeOffset += dashLength;
            return {
              ...item,
              dashArray: `${dashLength} ${circumference - dashLength}`,
              dashOffset: -offset,
              color: STATUS_STYLES[item.status]?.bar || '#3b82f6',
              percentage: Math.round(fraction * 100),
            };
          })
      : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Status Distribution Donut + Legend */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Application Status Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across recruitment stages
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {totalApplications} total
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="16"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.status}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900">{totalApplications}</span>
              <span className="text-[11px] font-medium text-slate-500">Apps</span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            {statusBreakdown.map((item) => {
              const pct =
                totalApplications > 0
                  ? Math.round((item.count / totalApplications) * 100)
                  : 0;
              const style = STATUS_STYLES[item.status] || STATUS_STYLES.Applied;

              return (
                <div key={item.status} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                    <span className="font-medium text-slate-700">{item.status}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-slate-900">{item.count}</span>
                    <span className="text-xs text-slate-400 w-9 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stage Funnel Bars & Job Type Mix */}
      <div className="card-surface p-6 flex flex-col justify-between gap-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Pipeline Volume by Stage
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual comparison of active & completed stages
          </p>

          <div className="mt-4 space-y-3">
            {statusBreakdown.map((item) => {
              const widthPct = Math.round((item.count / maxStatusCount) * 100);
              const barColor = STATUS_STYLES[item.status]?.bar || '#3b82f6';
              return (
                <div key={item.status}>
                  <div className="flex items-center justify-between text-xs font-medium mb-1">
                    <span className="text-slate-600">{item.status}</span>
                    <span className="text-slate-900 font-semibold">{item.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.count > 0 ? Math.max(widthPct, 6) : 0}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Applications by Job Type
          </p>
          <div className="grid grid-cols-3 gap-3">
            {jobTypeBreakdown.map((item) => (
              <div
                key={item.jobType}
                className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 text-center"
              >
                <div
                  className={`mx-auto mb-1.5 h-1.5 w-8 rounded-full bg-gradient-to-r ${
                    JOB_TYPE_COLORS[item.jobType] || 'from-blue-500 to-purple-600'
                  }`}
                />
                <p className="text-lg font-bold text-slate-900">{item.count}</p>
                <p className="text-xs font-medium text-slate-500">{item.jobType}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
