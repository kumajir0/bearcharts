import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/apiClient';
import { useAuth } from './useAuth';

export function useUpdateProfile() {
  const { setUser } = useAuth();
  return useMutation({
    mutationFn: (body) => api('/users/me', { method: 'PATCH', body }),
    onSuccess: (data) => setUser(data.user),
  });
}
