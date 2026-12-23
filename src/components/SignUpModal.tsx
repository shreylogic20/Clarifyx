import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import {
  Sparkles,
  Mail,
  User,
  Lock,
  AlertCircle,
  Loader2,
  KeyRound,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';

type SignInMethod = 'password' | 'email_otp';

export function SignUpModal() {
  const {
    showAuthModal,
    closeAuthModal,
    authModalMode,
    openAuthModal,
    signInWithEmail,
    signUpWithEmail,
    signInWithEmailOtp,
    verifyEmailOtp,
    resendConfirmationEmail,
  } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [signInMethod, setSignInMethod] = useState<SignInMethod>('password');
  const [otpSent, setOtpSent] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isSignUp = authModalMode === 'signup';
  const configured = isSupabaseConfigured();

  const clearAlerts = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setOtpCode('');
    setOtpSent(false);
    setAwaitingConfirmation(false);
    setSignInMethod('password');
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleClose = () => {
    resetForm();
    closeAuthModal();
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setErrorMsg('Enter your email address first.');
      return;
    }
    setResending(true);
    clearAlerts();
    try {
      const { error } = await resendConfirmationEmail(email.trim());
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Verification email resent! Please check your inbox and spam folder.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    setLoading(true);
    clearAlerts();
    try {
      const { error } = await signInWithEmailOtp(email.trim());
      if (error) {
        setErrorMsg(error.message);
      } else {
        setOtpSent(true);
        setSuccessMsg(
          `Authentication email sent to ${email.trim()}. Click the magic link in your email or enter the 6-digit code below.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    if (!configured) {
      setErrorMsg(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env and restart the dev server.'
      );
      return;
    }

    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    // Passwordless Email Link / 6-digit OTP sign-in flow
    if (!isSignUp && signInMethod === 'email_otp') {
      if (!otpSent) {
        await handleSendOtp();
        return;
      }

      if (otpCode.trim().length < 6) {
        setErrorMsg('Please enter the 6-digit verification code from your email.');
        return;
      }

      setLoading(true);
      try {
        const { error } = await verifyEmailOtp(email.trim(), otpCode.trim());
        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg('Email verified! Signed in successfully.');
          setTimeout(() => handleClose(), 800);
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    if (isSignUp && !name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    if (isSignUp && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setAwaitingConfirmation(false);

    try {
      if (isSignUp) {
        const { error, needsEmailConfirmation } = await signUpWithEmail(
          email.trim(),
          password,
          name.trim()
        );
        if (error) {
          setErrorMsg(error.message);
        } else if (needsEmailConfirmation) {
          setAwaitingConfirmation(true);
          setSuccessMsg(
            `Confirmation email sent to ${email.trim()}. Please verify your email before signing in.`
          );
        } else {
          setSuccessMsg('Account created successfully!');
          setTimeout(() => handleClose(), 1000);
        }
      } else {
        const { error, needsEmailConfirmation } = await signInWithEmail(
          email.trim(),
          password
        );
        if (error) {
          setErrorMsg(error.message);
          if (needsEmailConfirmation) {
            setAwaitingConfirmation(true);
          }
        } else {
          setSuccessMsg('Signed in successfully!');
          setTimeout(() => handleClose(), 800);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={showAuthModal} onClose={handleClose} maxWidth="max-w-md">
      <div className="text-center">
        <img
          src="/clarifyx-logo.png"
          alt="Clarifyx"
          className="mx-auto mb-4 h-14 w-14 rounded-2xl object-cover shadow-[0_0_20px_rgba(99,102,241,0.35)]"
        />
        <h2 className="font-display text-2xl font-bold text-white">
          {isSignUp ? 'Join ClarifyX' : 'Welcome Back'}
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-white/60">
          {isSignUp
            ? 'Create an account to save your generated tests, summaries, and revision roadmaps.'
            : 'Sign in with your password or an authentication email link / code.'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="mt-6 flex rounded-full bg-white/5 p-1 border border-white/10">
        <button
          type="button"
          onClick={() => {
            clearAlerts();
            setAwaitingConfirmation(false);
            setOtpSent(false);
            setOtpCode('');
            openAuthModal('signin');
          }}
          className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
            !isSignUp ? 'bg-white/15 text-white shadow-sm' : 'text-white/50 hover:text-white'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            clearAlerts();
            setAwaitingConfirmation(false);
            setOtpSent(false);
            setOtpCode('');
            openAuthModal('signup');
          }}
          className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
            isSignUp ? 'bg-white/15 text-white shadow-sm' : 'text-white/50 hover:text-white'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Sign In Method Toggle */}
      {!isSignUp && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              clearAlerts();
              setSignInMethod('password');
              setOtpSent(false);
              setOtpCode('');
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-all ${
              signInMethod === 'password'
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                : 'border-white/10 bg-white/[0.02] text-white/50 hover:text-white hover:border-white/20'
            }`}
          >
            <Lock size={12} /> Password
          </button>
          <button
            type="button"
            onClick={() => {
              clearAlerts();
              setAwaitingConfirmation(false);
              setSignInMethod('email_otp');
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-all ${
              signInMethod === 'email_otp'
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                : 'border-white/10 bg-white/[0.02] text-white/50 hover:text-white hover:border-white/20'
            }`}
          >
            <Mail size={12} /> Email Link / Code
          </button>
        </div>
      )}

      {/* Supabase Not Configured Error Banner */}
      {!configured && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
          <p>
            <strong>Supabase not connected.</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env</code> and restart your dev server.
          </p>
        </div>
      )}

      {/* Alert Messages */}
      {errorMsg && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
          <p>{errorMsg}</p>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          {awaitingConfirmation || otpSent ? (
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <Sparkles size={16} className="shrink-0 mt-0.5 text-emerald-400" />
          )}
          <p>{successMsg}</p>
        </div>
      )}

      {/* Resend confirmation email helper */}
      {awaitingConfirmation && (
        <button
          type="button"
          onClick={handleResendConfirmation}
          disabled={resending || !configured}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
        >
          {resending ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
          Resend Confirmation Email
        </button>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {isSignUp && (
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                autoComplete="name"
                className="input pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isSignUp}
              />
            </div>
          </div>
        )}

        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              type="email"
              autoComplete="email"
              disabled={!isSignUp && signInMethod === 'email_otp' && otpSent}
              className="input pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm disabled:opacity-60"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Password input for Sign Up or Password Sign In */}
        {(isSignUp || signInMethod === 'password') && (
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                minLength={isSignUp ? 6 : undefined}
                className="input pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {/* 6-digit OTP input after authentication email is sent */}
        {!isSignUp && signInMethod === 'email_otp' && otpSent && (
          <div>
            <label className="label">6-Digit Verification Code</label>
            <div className="relative">
              <KeyRound
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                className="input pl-10 tracking-[0.25em] font-mono bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm"
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-white/50">
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode('');
                  clearAlerts();
                }}
                className="hover:text-white transition-colors"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="hover:text-indigo-300 transition-colors disabled:opacity-50"
              >
                Resend email
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !configured}
          className="btn-accent w-full py-3 text-sm font-bold shadow-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isSignUp
            ? 'Create Free Account'
            : signInMethod === 'email_otp'
              ? otpSent
                ? 'Verify Code & Sign In'
                : 'Send Authentication Email'
              : 'Sign In'}
        </button>

        <p className="text-center text-[11px] text-white/40 pt-1">
          By continuing you agree to ClarifyX Terms & Privacy Policy.
        </p>
      </form>
    </Modal>
  );
}
