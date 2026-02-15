import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useColorScheme } from 'react-native';
import { Session, User } from '@/types/auth';
import { register, login, logout } from '@/lib/authApi';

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
  // secret code (readonly)
  secretCode: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const systemColorScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorScheme>(systemColorScheme || 'light');
  const [secretCode, setSecretCode] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setSession(session);
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load profile.secret_code when user changes
  useEffect(() => {
    let mounted = true;
    const loadSecret = async () => {
      if (!user) {
        if (mounted) setSecretCode(null);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('secret_code')
          .eq('user_id', user.id)
          .single();
        if (error) {
          // If the profile row doesn't exist yet, secretCode stays null
          if (mounted) setSecretCode(null);
        } else {
          if (mounted) setSecretCode((data as any)?.secret_code ?? null);
        }
      } catch (e) {
        if (mounted) setSecretCode(null);
      }
    };
    loadSecret();
    return () => {
      mounted = false;
    };
  }, [user]);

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
    setColorScheme(prev => prev === 'light' ? 'dark' : 'light');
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
    secretCode,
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
