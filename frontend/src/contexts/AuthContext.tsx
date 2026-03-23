import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi, UserProfile, ApiError } from "@/lib/api";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const profile = await authApi.getMe();
      setUser(profile);
    } catch {
      localStorage.removeItem("access_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      await authApi.register(email, password, fullName);
      // Auto sign in after register
      const { access_token } = await authApi.login(email, password);
      localStorage.setItem("access_token", access_token);
      const profile = await authApi.getMe();
      setUser(profile);
      return { error: null };
    } catch (e) {
      return { error: e as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { access_token } = await authApi.login(email, password);
      localStorage.setItem("access_token", access_token);
      const profile = await authApi.getMe();
      setUser(profile);
      return { error: null };
    } catch (e) {
      return { error: e as Error };
    }
  };

  const signOut = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const profile = await authApi.getMe();
      setUser(profile);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
