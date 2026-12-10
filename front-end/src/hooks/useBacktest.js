import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

export function useRunBacktest() {
  return useMutation({
    mutationFn: (config) => api('/backtest/dca', { method: 'POST', body: config }),
  });
}
