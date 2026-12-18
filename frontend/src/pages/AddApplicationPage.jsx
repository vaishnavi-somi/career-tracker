import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/ApplicationForm';

const AddApplicationPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    try {
      setSubmitting(true);
      const { data } = await api.post('/applications', payload);
      showToast('Job application added successfully!');
      navigate(`/applications/${data.application._id}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to add application.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applications
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Add New Application
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Log a new job or internship opportunity to track its progress.
        </p>
      </div>

      <ApplicationForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
        submitting={submitting}
        submitLabel="Create Application"
      />
    </div>
  );
};

export default AddApplicationPage;
