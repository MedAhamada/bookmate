import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import { tokenStorage } from '@/lib/apiClient';
import { apiClient } from '@/lib/apiClient';
import { useColorScheme } from 'react-native';
import { Session, User } from '@/types/auth';
import { register, login, logout } from '@/lib/authApi';
import { Profile } from '@/types/database';

type ColorScheme = 'light' | 'dark';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  colorScheme: ColorScheme;
  toggleColorScheme: () => void;
  // profile information (display_name, avatar_url, karma_score, secret_code)
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const systemColorScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorScheme>(
    systemColorScheme || 'light',
  );
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    // Restore session from stored token on app launch
    const restoreSession = async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (!token) {
          setLoading(false);
          return;
        }

        // Fetch current user from the API to validate token
        const { data, error } = await apiClient.get<{ user: User; session: Session }>('/auth/me');
        if (error || !data) {
          await tokenStorage.clearAll();
          setLoading(false);
          return;
        }

        setUser(data.user);
        setSession(data.session ?? null);
      } catch {
        await tokenStorage.clearAll();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Load profile when user changes
  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      if (!user) {
        if (mounted) setProfile(null);
        return;
      }
      try {
        const { data, error } = await apiClient.get<Profile>('/profile');
        if (error || !data) {
          if (mounted) setProfile(null);
        } else {
          if (mounted) setProfile(data);
        }
      } catch (e) {
        if (mounted) setProfile(null);
      }
    };
    loadProfile();
    return () => {
      mounted = false;
    };
  }, [user]);

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const { data, error } = await apiClient.get<Profile>('/profile');
      if (!error && data) {
        setProfile(data);
      }
    } catch (e) {
      console.error('Error refreshing profile:', e);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await login(email, password);
    console.log('data', data);
    console.log('error', error);
    if (error) throw error;
    if (data) {
      setUser(data.user);
      setSession(data.session);
    }
  };

  const signUp = async (email: string, password: string) => {
    console.log('email', email);
    console.log('password', password);
    const { data, error } = await register(email, password);
    console.log('data', data);
    console.log('error', error);
    if (error) {
      console.error(error);
      throw error;
    }
    if (data) {
      setUser(data.user);
      setSession(data.session);
    }
  };

  const signOut = async () => {
    const { error } = await logout();
    if (error) throw error;
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const toggleColorScheme = () => {
    setColorScheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    colorScheme,
    toggleColorScheme,
    profile,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
