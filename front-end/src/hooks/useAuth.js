import { useContext } from 'react';
import { AuthContext } from '../lib/authContext';

// { status: 'loading' | 'ready', user, login, signup, logout, setUser }
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
