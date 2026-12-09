
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { setAccessToken } from '../services/apiClient';
import { authService } from '../services/authService';

const SESSION_STORAGE_KEY = 'smart-api-auth-session';
const AuthContext = createContext(null);

function readStoredSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)) ?? null;
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  setAccessToken(session?.token);

  const persistSession = useCallback((authentication) => {
    const nextSession = {
      token: authentication.token,
      user: authentication.user,
    };

    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(nextSession)
    );

    setAccessToken(nextSession.token);
    setSession(nextSession);
  }, []);

  const login = useCallback(async (payload) => {
    const authentication = await authService.login(payload);
    persistSession(authentication);
    return authentication.user;
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    const authentication = await authService.register(payload);
    persistSession(authentication);
    return authentication.user;
  }, [persistSession]);

  const updateProfile = useCallback(async (payload) => {
    const updatedUser = await authService.updateProfile(payload);

    setSession((currentSession) => {
      if (!currentSession) return currentSession;

      const nextSession = {
        ...currentSession,
        user: updatedUser,
      };

      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(nextSession)
      );

      return nextSession;
    });

    return updatedUser;
  }, []);

  const changePassword = useCallback(async (payload) => {
    return await authService.changePassword(payload);
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    const updatedUser = await authService.getCurrentUser();

    setSession((currentSession) => {
      if (!currentSession) return currentSession;

      const nextSession = {
        ...currentSession,
        user: updatedUser,
      };

      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(nextSession)
      );

      return nextSession;
    });

    return updatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (session?.token) {
        await authService.logout();
      }
    } finally {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setAccessToken(null);
      setSession(null);
    }
  }, [session?.token]);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.token),
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshCurrentUser,
  }), [
    session,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshCurrentUser,
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
