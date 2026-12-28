import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await authService.getMe();
      setUser(res.data?.user || null);
      setProfile(res.data?.profile || null);
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const register = async (payload) => {
    const res = await authService.register(payload);
    setUser(res.data.user);
    setProfile(res.data.profile);
    queryClient.clear();
    return res;
  };

  const login = async (payload) => {
    const res = await authService.login(payload);
    setUser(res.data.user);
    setProfile(res.data.profile);
    queryClient.clear();
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setProfile(null);
      queryClient.clear();
    }
  };

  const updateLocalProfile = (nextProfile) => {
    setProfile((prev) => ({ ...(prev || {}), ...nextProfile }));
  };

  const updateLocalUser = (nextUser) => {
    setUser((prev) => ({ ...(prev || {}), ...nextUser }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: Boolean(user),
        isLoading,
        register,
        login,
        logout,
        refreshSession,
        updateLocalProfile,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

export default AuthContext;
