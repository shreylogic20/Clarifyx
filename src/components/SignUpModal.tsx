import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, Mail, User, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';

export function SignUpModal() {
  const {
    showAuthModal,
    closeAuthModal,
    authModalMode,
    openAuthModal,
    signInWithEmail,
    signUpWithEmail,
    signInWithOAuth,
  } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isSignUp = authModalMode === 'signup';

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleClose = () => {
    resetForm();
    closeAuthModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    if (isSignUp && !name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUpWithEmail(email.trim(), password.trim(), name.trim());
        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg('Account created successfully!');
          setTimeout(() => handleClose(), 1000);
        }
      } else {
        const { error } = await signInWithEmail(email.trim(), password.trim());
        if (error) {
          setErrorMsg(error.message);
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
    <Modal
      open={showAuthModal}
      onClose={handleClose}
      maxWidth="max-w-md"
    >
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-[0_0_20px_rgba(99,102,241,0.35)]">
          <Sparkles className="text-white" size={26} />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">
          {isSignUp ? 'Join ClarifyX' : 'Welcome Back'}
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-white/60">
          {isSignUp
            ? 'Create an account to save your generated tests, summaries, and revision roadmaps.'
            : 'Sign in to access your saved notes, test history, and account settings.'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="mt-6 flex rounded-full bg-white/5 p-1 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            openAuthModal('signin');
          }}
          className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
            !isSignUp
              ? 'bg-white/15 text-white shadow-sm'
              : 'text-white/50 hover:text-white'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            openAuthModal('signup');
          }}
          className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
            isSignUp
              ? 'bg-white/15 text-white shadow-sm'
              : 'text-white/50 hover:text-white'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
          <AlertCircle size={16} className="shrink-0 text-rose-400" />
          <p>{errorMsg}</p>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          <Sparkles size={16} className="shrink-0 text-emerald-400" />
          <p>{successMsg}</p>
        </div>
      )}

      {!isSupabaseConfigured() && (
        <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-amber-300/80">
          <strong>Note:</strong> Running in local preview mode. Setting credentials in <code>.env</code> will connect to live Supabase DB.
        </div>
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
              className="input pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              type="password"
              className="input pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 text-xs sm:text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-accent w-full py-3 text-sm font-bold shadow-lg mt-2 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isSignUp ? 'Create Free Account' : 'Sign In'}
        </button>

        <p className="text-center text-[11px] text-white/40 pt-1">
          By continuing you agree to ClarifyX Terms & Privacy Policy.
        </p>
      </form>
    </Modal>
  );
}
