import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../axiosInstance';

// ── Me / User ─────────────────────────────────────────────────────────────────

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const { data } = await api.get('/me');
      return data.data;
    },
  });
}

export function useDashboard() {
  const tz = new Date().getTimezoneOffset() * -1; // Invert: JS offset is negative for east
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get(`/me/dashboard?tz=${tz}`);
      return data.data;
    },
  });
}

// ── Academics ─────────────────────────────────────────────────────────────────

export function useAcademicsOverview() {
  return useQuery({
    queryKey: ['academics', 'overview'],
    queryFn: async () => {
      const { data } = await api.get('/academics/overview');
      return data.data;
    },
  });
}

export function useBooks(semester, field) {
  return useQuery({
    queryKey: ['books', semester, field],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (semester) params.set('semester', String(semester));
      if (field) params.set('field', field);
      const { data } = await api.get(`/academics/books?${params}`);
      return data.data.books;
    },
  });
}

export function useUnlockStatus() {
  return useQuery({
    queryKey: ['unlock-status'],
    queryFn: async () => {
      const { data } = await api.get('/academics/unlock-status');
      return data.data;
    },
  });
}

export function useDailyCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (date) => {
      const { data } = await api.post('/academics/checkin', date ? { date } : {});
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academics', 'overview'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useAccessBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (bookId) => {
      const { data } = await api.post(`/academics/books/${bookId}/access`);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['books'] });
    },
  });
}

// ── Case Log (Real) ───────────────────────────────────────────────────────────

export function useCaseLogs(status, department) {
  return useQuery({
    queryKey: ['case-logs', status, department],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (department) params.set('department', department);
      const { data } = await api.get(`/case-log?${params}`);
      return data.data.cases;
    },
  });
}

export function useCaseLog(id) {
  return useQuery({
    queryKey: ['case-log', id],
    queryFn: async () => {
      const { data } = await api.get(`/case-log/${id}`);
      return data.data.case;
    },
    enabled: !!id,
  });
}

export function useCreateCaseLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/case-log', payload);
      return data.data.case;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['case-logs'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateCaseLog(id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put(`/case-log/${id}`, payload);
      return data.data.case;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['case-logs'] });
      qc.invalidateQueries({ queryKey: ['case-log', id] });
    },
  });
}

// ── Practice Cases ────────────────────────────────────────────────────────────

export function usePracticeCases(type, category) {
  return useQuery({
    queryKey: ['practice-cases', type, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (type) params.set('type', type);
      if (category) params.set('category', category);
      const { data } = await api.get(`/case-log/practice?${params}`);
      return data.data.cases;
    },
  });
}

export function usePracticeProgress() {
  return useQuery({
    queryKey: ['practice-progress'],
    queryFn: async () => {
      const { data } = await api.get('/case-log/practice/progress');
      return data.data;
    },
  });
}

export function useCreatePracticeCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post('/case-log/practice', payload);
      return data.data.case;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['practice-cases'] });
      qc.invalidateQueries({ queryKey: ['practice-progress'] });
    },
  });
}

export function useSubmitPracticeForReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await api.post(`/case-log/practice/${id}/submit-review`);
      return data.data.case;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['practice-cases'] });
    },
  });
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export function useStreak() {
  return useQuery({
    queryKey: ['analytics', 'streak'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/streak');
      return data.data;
    },
  });
}

export function useReadinessScore() {
  return useQuery({
    queryKey: ['analytics', 'readiness'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/readiness-score');
      return data.data;
    },
  });
}

export function useProgressOverview() {
  return useQuery({
    queryKey: ['analytics', 'progress'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/progress-overview');
      return data.data;
    },
  });
}

export function useAccuracy() {
  return useQuery({
    queryKey: ['analytics', 'accuracy'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/accuracy');
      return data.data;
    },
  });
}

// ── Profile ───────────────────────────────────────────────────────────────────

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/profile');
      return data.data.user;
    },
  });
}

export function useUpdatePersonalInfo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put('/profile/personal-info', payload);
      return data.data.user;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useUpdateAcademicDetails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put('/profile/academic-details', payload);
      return data.data.user;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (docId) => {
      await api.delete(`/profile/documents/${docId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put('/profile/security/password', payload);
      return data.data;
    },
  });
}
