import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getProfile, upsertProfile, updateProfile } from '@/lib/db';
import type { Profile, Plan } from '@/types';

interface AuthActionResult {
  error: Error | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signedIn: boolean;
  userName: string;
  userEmail: string;
  plan: Plan;
  trialRemaining: number;
  showAuthModal: boolean;
  authModalMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signInWithEmailOtp: (email: string) => Promise<{ error: Error | null }>;
  verifyEmailOtp: (email: string, token: string) => Promise<AuthActionResult>;
  resendConfirmationEmail: (email: string) => Promise<{ error: Error | null }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateUserPlan: (plan: Plan) => Promise<void>;
  consumeTrialAction: () => Promise<void>;
}

const NOT_CONFIGURED_ERROR =
  'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file and restart the dev server.';

const AuthCtx = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signup');

  // Load initial profile data with guaranteed finalization
  const loadProfile = useCallback(async (authUser: User) => {
    try {
      let prof = await getProfile(authUser.id);
      if (!prof) {
        // Create initial profile if not found
        const { data: created, error: createError } = await upsertProfile({
          id: authUser.id,
          email: authUser.email || '',
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
          plan_type: 'free',
          trial_action_left: 3,
        });
        if (createError) {
          console.warn('Could not create profile row in Supabase:', createError);
        }
        prof = created;
      }
      setProfile(prof);
    } catch (e) {
      console.warn('Failed to load user profile:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Supabase Auth Listener & Session Restoration on Refresh
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    // 1. Immediately restore session & user state from localStorage on page refresh
    supabase.auth
      .getSession()
      .then(({ data: { session: currentSession }, error }) => {
        if (!isMounted) return;
        if (error) {
          console.warn('Error retrieving initial session:', error);
          setLoading(false);
          return;
        }

        if (currentSession?.user) {
          setSession(currentSession);
          setUser(currentSession.user);
          loadProfile(currentSession.user);
        } else {
          setSession(null);
          setUser(null);
          setProfile(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Failed to get Supabase session:', err);
        setLoading(false);
      });

    // 2. Handle onAuthStateChange events without infinite re-renders
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!isMounted) return;

      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
        if (newSession?.user) {
          setSession(newSession);
          setUser(newSession.user);
          await loadProfile(newSession.user);
        } else {
          setLoading(false);
        }
      } else if (event === 'TOKEN_REFRESHED') {
        setSession(newSession);
        setUser(newSession?.user ?? null);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
        setProfile(null);
        setShowAuthModal(false);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const openAuthModal = useCallback((mode: 'signin' | 'signup' = 'signup') => {
    setAuthModalMode(mode);
    setShowAuthModal(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setShowAuthModal(false);
  }, []);

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      fullName?: string
    ): Promise<AuthActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const displayName = fullName?.trim() || normalizedEmail.split('@')[0];

      if (!isSupabaseConfigured()) {
        return { error: new Error(NOT_CONFIGURED_ERROR) };
      }

      try {
        setLoading(true);
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: displayName,
            },
          },
        });

        if (error) {
          return { error };
        }

        // Supabase returns empty identities array when email already exists with confirmation enabled
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return { error: new Error('An account with this email already exists. Please sign in instead.') };
        }

        // Email confirmation is enabled: do NOT log the user in yet
        if (data.user && !data.session) {
          return { error: null, needsEmailConfirmation: true };
        }

        if (data.user && data.session) {
          setSession(data.session);
          setUser(data.user);
          const { data: createdProfile, error: profileError } = await upsertProfile({
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            full_name: displayName,
            plan_type: 'free',
            trial_action_left: 3,
          });
          if (profileError) {
            return {
              error: new Error(`Account created, but failed to save profile in Supabase: ${profileError}`),
            };
          }
          if (createdProfile) {
            setProfile(createdProfile);
          } else {
            await loadProfile(data.user);
          }
        }

        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('Sign up failed') };
      } finally {
        setLoading(false);
      }
    },
    [loadProfile]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();

      if (!isSupabaseConfigured()) {
        return { error: new Error(NOT_CONFIGURED_ERROR) };
      }

      try {
        setLoading(true);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) {
          const isUnconfirmed = error.message.toLowerCase().includes('email not confirmed');
          return {
            error: isUnconfirmed
              ? new Error('Please verify your email address before signing in. Check your inbox or resend the confirmation email below.')
              : error,
            needsEmailConfirmation: isUnconfirmed,
          };
        }

        if (!data.session || !data.user) {
          return { error: new Error('Unable to establish an authenticated session. Please try again.') };
        }

        setSession(data.session);
        setUser(data.user);
        await loadProfile(data.user);

        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('Sign in failed') };
      } finally {
        setLoading(false);
      }
    },
    [loadProfile]
  );

  const signInWithEmailOtp = useCallback(async (email: string): Promise<{ error: Error | null }> => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!isSupabaseConfigured()) {
      return { error: new Error(NOT_CONFIGURED_ERROR) };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: window.location.origin,
          shouldCreateUser: false,
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('signups not allowed') || msg.includes('user not found')) {
          return { error: new Error('No account found with this email. Please create an account first.') };
        }
        return { error };
      }

      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Failed to send authentication email.') };
    }
  }, []);

  const verifyEmailOtp = useCallback(
    async (email: string, token: string): Promise<AuthActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const cleanedToken = token.trim();

      if (!isSupabaseConfigured()) {
        return { error: new Error(NOT_CONFIGURED_ERROR) };
      }

      try {
        setLoading(true);
        const { data, error } = await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: cleanedToken,
          type: 'email',
        });

        if (error) {
          return { error };
        }

        if (!data.session || !data.user) {
          return { error: new Error('Invalid or expired verification code.') };
        }

        setSession(data.session);
        setUser(data.user);
        await loadProfile(data.user);

        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('Code verification failed.') };
      } finally {
        setLoading(false);
      }
    },
    [loadProfile]
  );

  const resendConfirmationEmail = useCallback(async (email: string): Promise<{ error: Error | null }> => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!isSupabaseConfigured()) {
      return { error: new Error(NOT_CONFIGURED_ERROR) };
    }

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      return { error };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Failed to resend confirmation email.') };
    }
  }, []);

  const signInWithOAuth = useCallback(
    async (provider: 'google' | 'github'): Promise<{ error: Error | null }> => {
      if (!isSupabaseConfigured()) {
        return { error: new Error('Supabase not configured in .env') };
      }
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin,
          },
        });
        return { error };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('OAuth failed') };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Supabase signOut error:', err);
    } finally {
      setUser(null);
      setSession(null);
      setProfile(null);
      setShowAuthModal(false);
      setLoading(false);

      if (typeof window !== 'undefined') {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('sb-') || key.includes('supabase')) {
            localStorage.removeItem(key);
          }
        });
        window.location.href = '/';
      }
    }
  }, [setUser, setSession, setProfile, setShowAuthModal, setLoading]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  const updateUserPlan = useCallback(
    async (newPlan: Plan) => {
      if (user) {
        await updateProfile(user.id, { plan_type: newPlan });
        setProfile((prev) => (prev ? { ...prev, plan_type: newPlan } : null));
      }
    },
    [user]
  );

  const consumeTrialAction = useCallback(async () => {
    if (user && profile) {
      const nextRemaining = Math.max(0, (profile.trial_action_left ?? 3) - 1);
      await updateProfile(user.id, { trial_action_left: nextRemaining });
      setProfile((prev) => (prev ? { ...prev, trial_action_left: nextRemaining } : null));
      if (nextRemaining === 0 && profile.plan_type === 'free') {
        setTimeout(() => {
          setAuthModalMode('signup');
          setShowAuthModal(true);
        }, 400);
      }
    }
  }, [user, profile]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      session,
      profile,
      loading,
      signedIn: Boolean(user),
      userName: profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || '',
      userEmail: profile?.email || user?.email || '',
      plan: profile?.plan_type || 'free',
      trialRemaining: profile?.trial_action_left ?? 3,
      showAuthModal,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signUpWithEmail,
      signInWithEmail,
      signInWithEmailOtp,
      verifyEmailOtp,
      resendConfirmationEmail,
      signInWithOAuth,
      signOut,
      refreshProfile,
      updateUserPlan,
      consumeTrialAction,
    }),
    [
      user,
      session,
      profile,
      loading,
      showAuthModal,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signUpWithEmail,
      signInWithEmail,
      signInWithEmailOtp,
      verifyEmailOtp,
      resendConfirmationEmail,
      signInWithOAuth,
      signOut,
      refreshProfile,
      updateUserPlan,
      consumeTrialAction,
    ]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}