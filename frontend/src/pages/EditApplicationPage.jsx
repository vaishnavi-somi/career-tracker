import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';

const EditApplicationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/applications/${id}`);
        setApplication(data.application);
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load application details.'));
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id]);

  const handleSubmit = async (payload) => {
    try {
      setSubmitting(true);
      await api.put(`/applications/${id}`, payload);
      showToast('Application updated successfully!');
      navigate(`/applications/${id}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update application.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application..." />;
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
          {error || 'Application not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/applications/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Application Details
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Edit Application — {application.companyName}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{application.jobRole}</p>
      </div>

      <ApplicationForm
        initialData={application}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/applications/${id}`)}
        submitting={submitting}
        submitLabel="Update Application"
      />
    </div>
  );
};

export default EditApplicationPage;
