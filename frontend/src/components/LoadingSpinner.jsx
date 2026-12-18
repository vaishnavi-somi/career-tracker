import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const wrapperClass = fullScreen
    ? 'min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3'
    : 'py-16 flex flex-col items-center justify-center gap-3';

  return (
    <div className={wrapperClass}>
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
};

export default LoadingSpinner;
