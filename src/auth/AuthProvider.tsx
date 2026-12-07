import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiRequest } from '@/api/client';
import {
  AuthResponseSchema,
  AuthUserSchema,
  SendCodeResponseSchema,
  type AuthUser,
  type GoogleLoginInput,
  type LoginInput,
  type RegisterInput,
  type SendCodeResponse,
  type UpdateProfileInput,
} from '@/contracts/auth';

const STORAGE_KEY = 'tenantops_auth_v1';

interface StoredSession {
  token: string;
  user: AuthUser;
}

function loadSession(initialUser?: AuthUser | null): StoredSession | null {
  if (initialUser !== undefined) {
    return initialUser ? { token: 'test_token', user: initialUser } : null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed?.token && parsed?.user?.email) {
      return parsed;
    }
  } catch {
    // Ignore invalid storage
  }
  return null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  loginWithGoogle: (input: GoogleLoginInput) => Promise<AuthUser>;
  loginDemo: (provider?: 'demo' | 'google') => Promise<AuthUser>;
  sendCode: (email: string) => Promise<SendCodeResponse>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  updateProfile: (input: UpdateProfileInput) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser?: AuthUser | null;
}) {
  const [session, setSession] = useState<StoredSession | null>(() =>
    loadSession(initialUser),
  );

  const persistSession = useCallback((next: StoredSession | null) => {
    setSession(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: input,
        responseSchema: AuthResponseSchema,
      });
      persistSession({ token: res.token, user: res.user });
      return res.user;
    },
    [persistSession],
  );

  const loginWithGoogle = useCallback(
    async (input: GoogleLoginInput) => {
      const res = await apiRequest('/auth/google', {
        method: 'POST',
        body: input,
        responseSchema: AuthResponseSchema,
      });
      persistSession({ token: res.token, user: res.user });
      return res.user;
    },
    [persistSession],
  );

  const loginDemo = useCallback(
    async (provider: 'demo' | 'google' = 'demo') => {
      const emailMap = {
        demo: 'admin@tenantops.io',
        google: 'elena.vance@acme.io',
      };
      return login({ email: emailMap[provider], password: 'password123' });
    },
    [login],
  );

  const sendCode = useCallback(async (email: string) => {
    return apiRequest('/auth/send-code', {
      method: 'POST',
      body: { email },
      responseSchema: SendCodeResponseSchema,
    });
  }, []);

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: input,
        responseSchema: AuthResponseSchema,
      });
      persistSession({ token: res.token, user: res.user });
      return res.user;
    },
    [persistSession],
  );

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!session) {
        throw new Error('Not authenticated');
      }
      const updatedUser = await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: {
          ...session.user,
          ...input,
        },
        responseSchema: AuthUserSchema,
      });
      persistSession({ token: session.token, user: updatedUser });
      return updatedUser;
    },
    [session, persistSession],
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.user),
      login,
      loginWithGoogle,
      loginDemo,
      sendCode,
      register,
      updateProfile,
      logout,
    }),
    [
      session,
      login,
      loginWithGoogle,
      loginDemo,
      sendCode,
      register,
      updateProfile,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
