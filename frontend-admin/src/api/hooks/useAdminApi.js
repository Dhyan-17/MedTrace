import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../axiosInstance';

// ── Student Management ────────────────────────────────────────────────────────

export function useStudents(degree, params) {
  return useQuery({
    queryKey: ['admin', 'students', degree, params],
    queryFn: async () => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') q.set(k, String(v));
      });
      const deg = degree?.toLowerCase() || 'mbbs';
      const { data } = await api.get(`/admin/${deg}/students?${q}`);
      return data.data;
    },
    enabled: !!degree,
  });
}

export function useStudentDetail(degree, id) {
  return useQuery({
    queryKey: ['admin', 'student', degree, id],
    queryFn: async () => {
      const deg = degree?.toLowerCase() || 'mbbs';
      const { data } = await api.get(`/admin/${deg}/students/${id}`);
      return data.data;
    },
    enabled: !!id && !!degree,
  });
}

export function useUpdateStudentStatus(degree, id) {
  const qc = useQueryClient();
  const deg = degree?.toLowerCase() || 'mbbs';
  return useMutation({
    mutationFn: async (status) => {
      const { data } = await api.put(`/admin/${deg}/students/${id}/status`, { status });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'student', degree, id] });
      qc.invalidateQueries({ queryKey: ['admin', 'students'] });
    },
  });
}

export function useUnlockOverride(degree, id) {
  const qc = useQueryClient();
  const deg = degree?.toLowerCase() || 'mbbs';
  return useMutation({
    mutationFn: async (semester) => {
      const { data } = await api.put(`/admin/${deg}/students/${id}/unlock-override`, { semester });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'student', degree, id] });
      qc.invalidateQueries({ queryKey: ['admin', 'students'] });
    },
  });
}

export function useCooldownOverride(degree, id) {
  const qc = useQueryClient();
  const deg = degree?.toLowerCase() || 'mbbs';
  return useMutation({
    mutationFn: async (cooldownOverrideDays) => {
      const { data } = await api.put(`/admin/${deg}/students/${id}/cooldown-override`, { cooldownOverrideDays });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'student', degree, id] });
      qc.invalidateQueries({ queryKey: ['admin', 'cooldown-queue'] });
    },
  });
}

// ── Book Management ───────────────────────────────────────────────────────────

export function useAdminBooks(semester, field, sort) {
  return useQuery({
    queryKey: ['admin', 'books', semester, field, sort],
    queryFn: async () => {
      const q = new URLSearchParams();
      if (semester) q.set('semester', String(semester));
      if (field) q.set('field', field);
      if (sort) q.set('sort', sort);
      const { data } = await api.get(`/admin/books?${q}`);
      return data.data.books;
    },
  });
}

export function useCreateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (formData) => {
      const { data } = await api.post('/admin/books', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data.book;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'books'] });
    },
  });
}

export function useUpdateBook(id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put(`/admin/books/${id}`, payload);
      return data.data.book;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'books'] });
    },
  });
}

export function useDeleteBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/books/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'books'] });
    },
  });
}

export function useBookAccessCount(id, range) {
  return useQuery({
    queryKey: ['admin', 'book-access', id, range],
    queryFn: async () => {
      const { data } = await api.get(`/admin/books/${id}/access-count?range=${range}`);
      return data.data;
    },
    enabled: !!id,
  });
}

// ── Cooldown & Settings ───────────────────────────────────────────────────────

export function useSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async () => {
      const { data } = await api.get('/admin/unlock/settings');
      return data.data;
    },
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.put('/admin/unlock/settings', payload);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'settings'] });
    },
  });
}

export function useCooldownQueue() {
  return useQuery({
    queryKey: ['admin', 'cooldown-queue'],
    queryFn: async () => {
      const { data } = await api.get('/admin/unlock/cooldown-queue');
      return data.data.queue;
    },
  });
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export function useAdminAnalyticsOverview(degree, range) {
  return useQuery({
    queryKey: ['admin', 'analytics', degree, range],
    queryFn: async () => {
      const path = degree && degree !== 'combined'
        ? `/admin/${degree.toLowerCase()}/analytics/overview?range=${range}`
        : `/admin/analytics/overview?range=${range}`;
      const { data } = await api.get(path);
      return data.data;
    },
  });
}
