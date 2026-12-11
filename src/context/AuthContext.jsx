import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import {
  registerUser,
  loginUser,
  logoutUser,
  resetPassword,
  getUserProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const loadProfile = useCallback(async (user) => {
    if (!user) {
      setUserProfile(null);
      return;
    }
    try {
      const profile = await getUserProfile(user.uid);
      setUserProfile(
        profile || {
          uid: user.uid,
          fullName: user.displayName || 'Campus User',
          email: user.email || '',
          role: 'staff',
        }
      );
    } catch {
      setUserProfile({
        uid: user.uid,
        fullName: user.displayName || 'Campus User',
        email: user.email || '',
        role: 'staff',
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      await loadProfile(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [loadProfile]);

  const register = useCallback(async ({ fullName, email, password }) => {
    const result = await registerUser({ fullName, email, password });
    setUserProfile(result.profile);
    return result.user;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    return loginUser({ email, password });
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUserProfile(null);
  }, []);

  const sendPasswordReset = useCallback(async (email) => {
    await resetPassword(email);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        authLoading,
        isAuthenticated: Boolean(currentUser),
        register,
        login,
        logout,
        sendPasswordReset,
        refreshProfile: () => loadProfile(currentUser),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
