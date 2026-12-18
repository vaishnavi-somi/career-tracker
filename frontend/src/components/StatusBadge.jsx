import { STATUS_STYLES } from '../constants/applicationOptions';

const StatusBadge = ({ status, size = 'md' }) => {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Applied;
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.badge} ${sizeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
};

export default StatusBadge;
