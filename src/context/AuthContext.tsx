import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface AdminProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  canClaimInitialAdmin: boolean;
  adminProfile: AdminProfile | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  claimInitialAdmin: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canClaimInitialAdmin, setCanClaimInitialAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const checkAdminStatus = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setCanClaimInitialAdmin(false);
      setAdminProfile(null);
      setLoading(false);
      return;
    }

    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/admin/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setAuthError(body.error || 'Unable to verify administrator privileges.');
        setIsAdmin(false);
        setCanClaimInitialAdmin(false);
        setAdminProfile(null);
      } else {
        const data = await res.json();
        setIsAdmin(Boolean(data.isAdmin));
        setCanClaimInitialAdmin(Boolean(data.canClaimInitialAdmin));
        setAdminProfile(data.admin || null);
        setAuthError(null);
      }
    } catch {
      setAuthError('Network error verifying session.');
      setIsAdmin(false);
      setCanClaimInitialAdmin(false);
      setAdminProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(true);
      checkAdminStatus(firebaseUser);
    });
    return () => unsubscribe();
  }, [checkAdminStatus]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      await checkAdminStatus(result.user);
    } catch (error: any) {
      if (error?.code !== 'auth/popup-closed-by-user') {
        setAuthError(error?.message || 'Google sign-in failed.');
      }
    }
  }, [checkAdminStatus]);

  const claimInitialAdmin = useCallback(async () => {
    if (!user) return;
    setAuthError(null);
    const token = await user.getIdToken();
    const res = await fetch('/api/admin/auth/claim', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAuthError(data.error || 'Failed to claim administrator access.');
      return;
    }
    await checkAdminStatus(user);
  }, [user, checkAdminStatus]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    setCanClaimInitialAdmin(false);
    setAdminProfile(null);
    setAuthError(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!user) return null;
    return user.getIdToken();
  }, [user]);

  const refreshAdminStatus = useCallback(async () => {
    await checkAdminStatus(user);
  }, [checkAdminStatus, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        canClaimInitialAdmin,
        adminProfile,
        authError,
        signInWithGoogle,
        claimInitialAdmin,
        logout,
        getIdToken,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
