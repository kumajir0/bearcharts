import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

export function useLeagues() {
  return useQuery({
    queryKey: ['leagues'],
    queryFn: () => api('/leagues'),
    select: (data) => data.leagues,
  });
}

export function useCreateLeague() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api('/leagues', { method: 'POST', body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leagues'] }),
  });
}

export function useJoinLeague() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inviteCode) => api('/leagues/join', { method: 'POST', body: { inviteCode } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leagues'] }),
  });
}

export function useLeaderboard(leagueId) {
  return useQuery({
    queryKey: ['leaderboard', leagueId],
    queryFn: () => api(`/leagues/${leagueId}/leaderboard`),
    retry: (count, err) => err.status !== 404 && count < 2,
  });
}

export function useSubmitEntry(leagueId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (plan) => api(`/leagues/${leagueId}/entry`, { method: 'PUT', body: plan }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaderboard', leagueId] });
      qc.invalidateQueries({ queryKey: ['leagues'] });
    },
  });
}
