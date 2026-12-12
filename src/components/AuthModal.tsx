import { Loader2, Lock, Mail, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type Mode = 'signin' | 'signup';

const GENERIC_ERROR = 'Could not sign you in. Please check your details and try again.';

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result =
        mode === 'signin'
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signUp({ email: email.trim(), password });
      if (result.error) {
        setError(
          mode === 'signup' && result.error.message.toLowerCase().includes('already registered')
            ? 'That email already has an account. Try signing in instead.'
            : GENERIC_ERROR,
        );
        return;
      }
      if (mode === 'signup' && !result.data.session) {
        setError('');
        setMode('signin');
        // Keep the form open; a neutral prompt below explains what happened.
        setError('Account created. If a confirmation email is required, use the link then sign in.');
        return;
      }
      onSuccess?.();
      onClose();
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async () => {
    setError('');
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname + '#reviews' },
    });
    if (err) {
      setError(GENERIC_ERROR);
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'signin' ? 'Sign in' : 'Create account'}
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0D130F]/95 p-6 sm:p-7 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8E9B92] hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-xl font-bold text-[#FFFFFF]">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="mt-1 text-sm text-[#D5DDD7]">
          {mode === 'signin'
            ? 'Sign in to attach photos to your reviews.'
            : 'An account lets you attach photos to your reviews.'}
        </p>

        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={busy}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors duration-150 disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M24 12.25c0-.82-.07-1.61-.2-2.37H12v4.49h6.73a5.76 5.76 0 0 1-2.5 3.78v3.14h4.04c2.36-2.18 3.73-5.39 3.73-9.04z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.38 0 6.22-1.12 8.3-3.04l-4.04-3.14c-1.12.76-2.56 1.2-4.26 1.2-3.28 0-6.06-2.21-7.05-5.2H.78v3.24A11.99 11.99 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M4.95 14.06a7.2 7.2 0 0 1 0-4.6V6.22H.78a12 12 0 0 0 0 10.78l4.17-3.24z"
            />
            <path
              fill="#4285F4"
              d="M12 4.75c1.85 0 3.51.64 4.82 1.89l3.6-3.6C18.2 1.14 15.38 0 12 0A11.99 11.99 0 0 0 .78 6.22l4.17 3.24c.99-2.99 3.77-5.21 7.05-5.21z"
            />
          </svg>
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#8E9B92]">
          <span className="h-px flex-1 bg-white/15" />
          or with your email
          <span className="h-px flex-1 bg-white/15" />
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-[#F4F5F7]">
              Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E9B92]" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                placeholder="you@example.com"
                className="min-h-[48px] w-full rounded-lg border border-white/20 bg-[#090D0A]/80 pl-10 pr-4 py-3 text-sm text-[#FFFFFF] placeholder-[#8E9B92] focus:border-[#F2B432] focus:outline-none transition-colors"
              />
            </div>
          </div>
          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-[#F4F5F7]">
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E9B92]" />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={6}
                required
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                className="min-h-[48px] w-full rounded-lg border border-white/20 bg-[#090D0A]/80 pl-10 pr-4 py-3 text-sm text-[#FFFFFF] placeholder-[#8E9B92] focus:border-[#F2B432] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-[#FFB3B3]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F2B432] px-6 py-3.5 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-[#CBD4CD]">
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
            className="font-semibold text-[#F2B432] hover:underline underline-offset-4"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
