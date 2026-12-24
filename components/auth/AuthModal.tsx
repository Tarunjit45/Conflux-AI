// Conflux Platform — Calm Editorial Sign In & Create Account Portal (/login, /auth)
// Split-screen layout featuring the sunlit heritage storefront visual ONLY on auth pages.
// Preserves 100% of authentication, RBAC redirects, and error handling logic.

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../lib/authContext';
import {
  Shield,
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const AUTH_VISUAL = '/images/auth-editorial-storefront.jpg';

export const AuthModal: React.FC = () => {
  const { user, role, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError?: boolean;
    isRateLimit?: boolean;
  } | null>(null);

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (user) {
      if (role === 'ADMIN') {
        navigate('/admin/businesses', { replace: true });
      } else {
        navigate('/discover', { replace: true });
      }
    }
  }, [user, role, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setMessage(null);

    if (mode === 'LOGIN') {
      const res = await login(email, password);
      setIsLoading(false);

      if (res.success) {
        setMessage({ text: 'Signed in successfully!' });
      } else {
        const rawErr = res.error || '';
        const isRateLimit = rawErr.toLowerCase().includes('rate limit');
        const isInvalid = rawErr.includes('Invalid login credentials');

        let errorMsg = rawErr || 'Authentication failed. Please check your credentials.';
        if (isInvalid) {
          errorMsg = 'Invalid email or password. Please verify your credentials.';
        } else if (rawErr.includes('Email not confirmed')) {
          errorMsg = 'Email is not confirmed yet. Please verify your email inbox.';
        } else if (isRateLimit) {
          errorMsg = 'Too many attempts. Please wait a moment before trying again.';
        }

        setMessage({ text: errorMsg, isError: true, isRateLimit });
      }
    } else {
      // REGISTER
      if (password.length < 6) {
        setIsLoading(false);
        setMessage({ text: 'Password must be at least 6 characters.', isError: true });
        return;
      }

      const res = await register({
        email: email.trim(),
        password,
        fullName: fullName.trim() || undefined,
        role: 'PUBLIC_USER'
      });
      setIsLoading(false);

      if (res.success) {
        setMessage({ text: 'Account created successfully! Signing in...' });
      } else {
        setMessage({
          text: res.error || 'Registration failed. Please try again with a valid email.',
          isError: true,
          isRateLimit: res.isRateLimit
        });
      }
    }
  };

  const inputClass =
    'w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium';

  return (
    <main className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-10 bg-white font-inter text-slate-950 overflow-hidden">
      {/* Subtle Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(29,78,216,0.07), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.025) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 56px 56px, 56px 56px',
          maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200/80 shadow-[0_24px_64px_rgba(15,23,42,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Visual Editorial Panel (Image used ONLY on Sign In & Create Account pages) */}
        <div className="relative lg:col-span-6 h-44 sm:h-56 lg:h-auto lg:min-h-[600px] bg-slate-900 overflow-hidden">
          <img
            src={AUTH_VISUAL}
            alt="Sunlit modern local storefront along a tree-lined avenue in West Bengal"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20"
          />

          {/* Top Brand Tag */}
          <div className="relative z-10 flex flex-col justify-between h-full p-5 sm:p-8 lg:p-10 text-white">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-medium tracking-wide">
              <Shield size={13} className="text-blue-200" />
              <span>Conflux AI Trust Network</span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-2xl lg:text-[1.75rem] font-bold tracking-[-0.025em] leading-[1.15]">
                  Where local trust becomes discoverable.
                </h2>
                <p className="hidden sm:block text-xs lg:text-sm text-slate-200/90 leading-relaxed max-w-sm">
                  Verified business records, honest local guides, and direct owner connections across West Bengal.
                </p>
              </div>

              <div className="hidden lg:flex flex-col gap-2 pt-2 border-t border-white/15 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                  <span>Human-reviewed business identities</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-blue-300 shrink-0" />
                  <span>Local discovery across 23 districts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>Free account for residents &amp; business owners</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.025em]">
              {mode === 'LOGIN' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {mode === 'LOGIN'
                ? 'Sign in to manage your verified listing, local contributions, or admin workspace.'
                : 'Join Conflux to suggest local updates and manage your business presence.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex rounded-full bg-slate-100 border border-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('LOGIN');
                setMessage(null);
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                mode === 'LOGIN'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('REGISTER');
                setMessage(null);
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                mode === 'REGISTER'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'REGISTER' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Shouvik Roy"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 block">
                Email Address <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 block">
                Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={mode === 'REGISTER' ? 'At least 6 characters' : '••••••••••••'}
                  className={inputClass}
                  required
                  minLength={6}
                />
              </div>
            </div>

            {message && (
              <div
                role="alert"
                className={`p-3.5 rounded-2xl text-xs ${
                  message.isError
                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  {message.isError ? (
                    <AlertCircle size={15} className="text-rose-600 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <span className="font-medium leading-relaxed">{message.text}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-full bg-slate-950 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-r-transparent rounded-full animate-spin" />
                  <span>{mode === 'LOGIN' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'LOGIN' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
            <span>
              Own a local shop?{' '}
              <Link to="/list-business" className="font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-2">
                List free
              </Link>
            </span>
            <Link to="/register" className="font-medium text-slate-600 hover:text-slate-950 transition-colors">
              Resident profile setup &rarr;
            </Link>
          </div>
        </div>
      </motion.div>
    </main>
  );
};

export default AuthModal;
