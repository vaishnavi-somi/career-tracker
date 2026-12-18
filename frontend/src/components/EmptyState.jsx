const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="card-surface p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
