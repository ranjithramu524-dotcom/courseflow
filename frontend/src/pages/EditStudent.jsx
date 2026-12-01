import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StudentForm from '../components/StudentForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { studentService } from '../services/studentService';
import { useToast } from '../context/ToastContext';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await studentService.getStudentById(id);
        setStudent(data);
      } catch (err) {
        toast.error(err.message || 'Unable to load student profile');
        navigate('/students');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, toast]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await studentService.updateStudent(student._id, payload);
      toast.success(`${res.data.fullName} has been updated successfully.`, 'Profile Updated');
      navigate(`/students/${student._id}`);
    } catch (err) {
      setServerErrors(err.errors || {});
      toast.error(err.message || 'Failed to update student', 'Update Error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading student form..." fullHeight />;

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate(`/students/${id}`)}
          className="btn-secondary !py-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </button>
      </div>

      <StudentForm
        mode="edit"
        initialData={student}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverErrors={serverErrors}
        onCancel={() => navigate(`/students/${id}`)}
      />
    </div>
  );
}
