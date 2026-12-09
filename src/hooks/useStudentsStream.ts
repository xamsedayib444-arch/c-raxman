import { useCallback, useEffect, useState } from 'react';
import type { ApiExchange, Student, StudentPayload } from '../types/student';

interface StreamState {
  students: Student[];
  loading: boolean;
  error: string | null;
  streamConnected: boolean;
  exchanges: ApiExchange[];
}

export function useStudentsStream() {
  const [state, setState] = useState<StreamState>({
    students: [],
    loading: true,
    error: null,
    streamConnected: false,
    exchanges: [],
  });

  const recordExchange = useCallback((exchange: Omit<ApiExchange, 'id' | 'timestamp'>) => {
    const entry: ApiExchange = {
      ...exchange,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
    setState((prev) => ({
      ...prev,
      exchanges: [entry, ...prev.exchanges].slice(0, 12),
    }));
  }, []);

  const refreshStudents = useCallback(async () => {
    const started = performance.now();
    try {
      const res = await fetch('/api/students.php');
      const durationMs = Math.round(performance.now() - started);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: Student[] = await res.json();
      setState((prev) => ({
        ...prev,
        students: data,
        loading: false,
        error: null,
      }));
      recordExchange({
        method: 'GET',
        endpoint: '/api/students.php',
        status: res.status,
        durationMs,
        summary: `Fetched ${data.length} students`,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to reach REST API',
      }));
    }
  }, [recordExchange]);

  useEffect(() => {
    refreshStudents();

    const eventSource = new EventSource('/api/students-stream');
    eventSource.onopen = () => {
      setState((prev) => ({ ...prev, streamConnected: true }));
    };
    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.type === 'snapshot' && Array.isArray(payload.students)) {
          setState((prev) => ({
            ...prev,
            students: payload.students,
            loading: false,
            error: null,
          }));
        }
      } catch {
        // Ignore malformed SSE frame
      }
    };
    eventSource.onerror = () => {
      setState((prev) => ({ ...prev, streamConnected: false }));
    };

    return () => {
      eventSource.close();
    };
  }, [refreshStudents]);

  const createStudent = useCallback(
    async (payload: StudentPayload): Promise<{ ok: boolean; error?: string; student?: Student }> => {
      const started = performance.now();
      try {
        const res = await fetch('/api/students.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const durationMs = Math.round(performance.now() - started);
        const data = await res.json();
        recordExchange({
          method: 'POST',
          endpoint: '/api/students.php',
          status: res.status,
          durationMs,
          summary: res.ok ? `Added ${payload.student_id}` : data.error || 'Create failed',
        });
        if (!res.ok) {
          return { ok: false, error: data.error || 'Failed to add student' };
        }
        await refreshStudents();
        return { ok: true, student: data.student };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Network error',
        };
      }
    },
    [recordExchange, refreshStudents]
  );

  const updateStudent = useCallback(
    async (
      id: number,
      payload: StudentPayload
    ): Promise<{ ok: boolean; error?: string; student?: Student }> => {
      const started = performance.now();
      try {
        const res = await fetch(`/api/students.php?id=${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const durationMs = Math.round(performance.now() - started);
        const data = await res.json();
        recordExchange({
          method: 'PUT',
          endpoint: `/api/students.php?id=${id}`,
          status: res.status,
          durationMs,
          summary: res.ok ? `Updated ${payload.student_id}` : data.error || 'Update failed',
        });
        if (!res.ok) {
          return { ok: false, error: data.error || 'Failed to update student' };
        }
        await refreshStudents();
        return { ok: true, student: data.student };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Network error',
        };
      }
    },
    [recordExchange, refreshStudents]
  );

  const deleteStudent = useCallback(
    async (id: number, label?: string): Promise<{ ok: boolean; error?: string }> => {
      const started = performance.now();
      try {
        const res = await fetch(`/api/students.php?id=${id}`, {
          method: 'DELETE',
        });
        const durationMs = Math.round(performance.now() - started);
        const data = await res.json();
        recordExchange({
          method: 'DELETE',
          endpoint: `/api/students.php?id=${id}`,
          status: res.status,
          durationMs,
          summary: res.ok ? `Deleted ${label || `#${id}`}` : data.error || 'Delete failed',
        });
        if (!res.ok) {
          return { ok: false, error: data.error || 'Failed to delete student' };
        }
        await refreshStudents();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Network error',
        };
      }
    },
    [recordExchange, refreshStudents]
  );

  const resetStudents = useCallback(async () => {
    const started = performance.now();
    try {
      const res = await fetch('/api/students/reset', { method: 'POST' });
      const durationMs = Math.round(performance.now() - started);
      if (res.ok) {
        const data = await res.json();
        setState((prev) => ({ ...prev, students: data.students }));
        recordExchange({
          method: 'POST',
          endpoint: '/api/students/reset',
          status: res.status,
          durationMs,
          summary: 'Reset to 4 default records',
        });
      }
    } catch {
      // ignore
    }
  }, [recordExchange]);

  return {
    students: state.students,
    loading: state.loading,
    error: state.error,
    streamConnected: state.streamConnected,
    exchanges: state.exchanges,
    refreshStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    resetStudents,
    recordExchange,
  };
}
