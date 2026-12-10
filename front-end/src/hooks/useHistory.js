import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

export function useHistory() {
  return useQuery({
    queryKey: ['history'],
    queryFn: () => api('/backtest/history'),
    select: (data) => data.items,
  });
}

export function useSaveBacktest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, config }) => api('/backtest/history', { method: 'POST', body: { name, config } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['history'] }),
  });
}

export function useDeleteBacktest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api(`/backtest/history/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['history'] }),
  });
}
