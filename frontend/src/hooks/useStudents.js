import { useCallback, useEffect, useState } from 'react';
import { studentService } from '../services/studentService';

export function useStudents(initialParams = {}) {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: initialParams.limit || 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchStudents = useCallback(async (overrideParams) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = overrideParams || params;
      const res = await studentService.getStudents(queryParams);
      setStudents(res.data || []);
      setPagination(
        res.pagination || {
          total: (res.data || []).length,
          page: 1,
          limit: queryParams.limit || 10,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(err.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchStudents(params);
  }, [fetchStudents, params]);

  return {
    students,
    pagination,
    loading,
    error,
    params,
    setParams,
    refetch: fetchStudents,
  };
}
