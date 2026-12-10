import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

// Whether the server has an AI key. Without one the advisor stays hidden.
export function useAdvisorStatus() {
  return useQuery({
    queryKey: ['ai-status'],
    queryFn: () => api('/ai/status', { auth: false }),
    select: (data) => data.available,
    staleTime: 10 * 60 * 1000,
  });
}
