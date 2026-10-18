import { useEffect, useState, useCallback } from 'react';
import { hrmsApi } from '../api/apps/hrmsApi.js';

/**
 * Generic hook for HRMS API calls with loading/error state.
 */
export function useHrms(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      setData(res?.data || res);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

// ═══ Specific data hooks ═══

export function useHrmsDashboard() {
  return useHrms(() => hrmsApi.getDashboard(), []);
}

export function useEmployees(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listEmployees(params), [key]);
}

export function useEmployee(id) {
  return useHrms(() => (id ? hrmsApi.getEmployee(id) : Promise.resolve({ data: null })), [id]);
}

export function useDepartments(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listDepartments(params), [key]);
}

export function useAttendance(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listAttendance(params), [key]);
}

export function useLeaves(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listLeaves(params), [key]);
}

export function usePayrolls(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listPayrolls(params), [key]);
}

export function useSalarySlips(params = {}) {
  const key = JSON.stringify(params);
  return useHrms(() => hrmsApi.listSalarySlips(params), [key]);
}

export function useHrmsSettings() {
  return useHrms(() => hrmsApi.getSettings(), []);
}

export default useHrms;
