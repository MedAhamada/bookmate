import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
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
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setSession(session);
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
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
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();
        if (error) {
          if (mounted) setProfile(null);
        } else {
          if (mounted) setProfile((data as any) ?? null);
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
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (!error && data) {
        setProfile((data as any) ?? null);
      }
    } catch (e) {
      console.error('Error refreshing profile:', e);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await login(email, password);
    if (error) throw error;
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await register(email, password);
    if (error) {
      console.error(error);
      throw error;
    }
  };

  const signOut = async () => {
    const { error } = await logout();
    if (error) throw error;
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
