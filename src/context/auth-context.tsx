import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { ApiError, setApiToken } from '@/services/apiClient';
import { authApi } from '@/services/authService';
import { clearAuthToken, readAuthToken, saveAuthToken } from '@/services/authStorage';
import type { ApiUser } from '@/types/chat';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: ApiUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<ApiUser | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Restore the session on app start. The token is the only persisted secret;
  // the profile is re-read from the server so it cannot go stale or be forged.
  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      const token = await readAuthToken();

      if (!token) {
        if (!cancelled) {
          setStatus('signedOut');
        }
        return;
      }

      setApiToken(token);

      try {
        const response = await authApi.me();

        if (!cancelled) {
          setUser(response.user);
          setStatus('signedIn');
        }
      } catch {
        setApiToken(null);
        await clearAuthToken();

        if (!cancelled) {
          setUser(null);
          setStatus('signedOut');
        }
      }
    };

    void restore();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email: email.trim(), password });
      await saveAuthToken(response.token);
      setApiToken(response.token);

      if (mountedRef.current) {
        setUser(response.user);
        setStatus('signedIn');
      }
    } catch (error) {
      throw new Error(errorMessage(error));
    }
  }, []);

  const signUp = useCallback(
    async (input: { name: string; email: string; password: string; confirmPassword: string }) => {
      try {
        const response = await authApi.register(input);
        await saveAuthToken(response.token);
        setApiToken(response.token);

        if (mountedRef.current) {
          setUser(response.user);
          setStatus('signedIn');
        }
      } catch (error) {
        throw new Error(errorMessage(error));
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the network call fails, the local session must be cleared.
    }

    await clearAuthToken();
    setApiToken(null);

    if (mountedRef.current) {
      setUser(null);
      setStatus('signedOut');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      if (mountedRef.current) {
        setUser(response.user);
      }
    } catch {
      // Non-fatal: the signed-in user's own profile is cosmetic here.
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, signIn, signUp, signOut, refreshUser }),
    [status, user, signIn, signUp, signOut, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
