import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from '../../lib/authContext';
import { api, refreshSession, setAccessToken, setSessionEndedHandler } from '../../lib/apiClient';

// Holds the current user. The access token stays in memory only; on page load
// the refresh cookie restores the session.
export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState({ status: 'loading', user: null });

  const endSession = useCallback(() => {
    setAccessToken(null);
    queryClient.clear(); // the next user must not see old data
    setState({ status: 'ready', user: null });
  }, [queryClient]);

  useEffect(() => {
    setSessionEndedHandler(endSession);
    refreshSession()
      .then((data) => setState({ status: 'ready', user: data.user }))
      .catch(() => setState({ status: 'ready', user: null }));
  }, [endSession]);

  const startSession = useCallback(
    (data) => {
      queryClient.clear();
      setAccessToken(data.accessToken);
      setState({ status: 'ready', user: data.user });
      return data.user;
    },
    [queryClient],
  );

  const value = useMemo(
    () => ({
      ...state,
      login: async (body) => startSession(await api('/auth/login', { method: 'POST', body, auth: false })),
      signup: async (body) => startSession(await api('/auth/register', { method: 'POST', body, auth: false })),
      logout: async () => {
        try {
          await api('/auth/logout', { method: 'POST', auth: false });
        } finally {
          endSession();
        }
      },
      setUser: (user) => setState((s) => ({ ...s, user })),
    }),
    [state, startSession, endSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
