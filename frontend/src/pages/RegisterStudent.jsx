import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StudentForm from '../components/StudentForm';
import { studentService } from '../services/studentService';
import { useToast } from '../context/ToastContext';

export default function RegisterStudent() {
  const [generatedId, setGeneratedId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const navigate = useNavigate();
  const toast = useToast();

  const fetchNextId = useCallback(async () => {
    try {
      const id = await studentService.getNextStudentId();
      setGeneratedId(id);
    } catch {
      const year = new Date().getFullYear();
      setGeneratedId(`STU-${year}-0001`);
    }
  }, []);

  useEffect(() => {
    fetchNextId();
  }, [fetchNextId]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await studentService.createStudent(payload);
      toast.success(
        `${res.data.fullName} (${res.data.studentId}) has been registered successfully.`,
        'Registration Complete'
      );
      navigate(`/students/${res.data._id}`);
    } catch (err) {
      setServerErrors(err.errors || {});
      toast.error(err.message || 'Failed to register student', 'Registration Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="btn-secondary !py-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </button>
      </div>

      <StudentForm
        mode="create"
        generatedId={generatedId}
        onRefreshId={fetchNextId}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverErrors={serverErrors}
      />
    </div>
  );
}
