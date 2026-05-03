'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { selectCurrentUser, selectIsAuthenticated } from '@/features/auth/authSlice';
import { authApi } from '@/features/auth/authApi';
import type { User } from '@/types/auth';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  // If we already have a user in Redux (e.g. just logged in this session),
  // skip the network check entirely and render immediately.
  const [resolved, setResolved] = useState(isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      setResolved(true);
      return;
    }

    // Attempt to restore the session from the existing httpOnly cookie.
    // We use initiate() directly so we own the loading state via useState —
    // RTK Query's isLoading has edge cases with skip:true mid-flight in React 19.
    const req = dispatch(authApi.endpoints.getMe.initiate());

    // Mark resolved whether getMe succeeds or fails.
    // On 401 + refresh failure, baseQueryWithReauth handles the redirect to /login.
    req.finally(() => setResolved(true));

    return () => {
      req.unsubscribe?.();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Also resolve immediately if auth state is set externally (e.g. login page sets it).
  useEffect(() => {
    if (isAuthenticated) setResolved(true);
  }, [isAuthenticated]);

  if (!resolved) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand" />
          <span className="text-[12px] text-gray-400">Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}
