import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Lock, Eye, EyeOff, BookOpen, Loader2 } from 'lucide-react';
import Modal from './Modal';

interface Props {
  onClose: () => void;
}

export default function LoginModal({ onClose }: Props) {
  const { login, signUp, theme, isLocked, loginAttemptsRemaining } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const isDark = theme === 'dark';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (isSignUp) {
      const result = await signUp(email, password);
      if (result.success) {
        setSuccessMsg(result.message || 'Account created. Check your email for a confirmation link before logging in.');
      } else {
        setError(result.message);
      }
    } else {
      const result = await login(email, password);
      if (result.success) {
        onClose();
      } else {
        setError(result.message);
        setPassword('');
      }
    }
    setLoading(false);
  };

  return (
    <Modal onClose={onClose} title={isSignUp ? 'Create account' : 'Sign in'} isDark={isDark} className="max-w-sm">
      <div className="p-8">
        <div className="text-center mb-8">
          <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
            isDark ? 'bg-blue-900/50' : 'bg-blue-50'
          }`}>
            <BookOpen className={`w-7 h-7 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
          </div>
          <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {isSignUp ? 'Create an account' : 'Welcome back'}
          </h2>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {isSignUp ? 'Sign up to access the library system' : 'Sign in to Mwareni Secondary Library'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Email address
            </label>
            <div className="relative">
              <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoFocus
                autoComplete="email"
                aria-describedby={error ? 'auth-error' : undefined}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                  isDark
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${error ? 'border-red-400' : ''}`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Password
            </label>
            <div className="relative">
              <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                disabled={isLocked && !isSignUp}
                aria-describedby={error ? 'auth-error' : undefined}
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                  isDark
                    ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${error ? 'border-red-400' : ''} ${isLocked && !isSignUp ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-md ${
                  isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                }`}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p id="auth-error" className="text-red-500 text-xs flex items-center gap-1.5" role="alert">
              <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
              {error}
            </p>
          )}
          {successMsg && (
            <p className="text-emerald-600 text-xs flex items-center gap-1.5" role="status">
              <span className="w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
              {successMsg}
            </p>
          )}
          {!isLocked && !isSignUp && loginAttemptsRemaining < 5 && loginAttemptsRemaining > 0 && (
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              {loginAttemptsRemaining} attempt{loginAttemptsRemaining !== 1 ? 's' : ''} remaining
            </p>
          )}
          {isLocked && !isSignUp && (
            <p className="text-red-500 text-xs" role="alert">
              Account locked. Please wait before trying again.
            </p>
          )}

          <button
            type="submit"
            disabled={!email || !password || loading || (isLocked && !isSignUp)}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isSignUp ? 'Creating...' : 'Signing in...'}
              </>
            ) : (
              isSignUp ? 'Create account' : 'Sign in'
            )}
          </button>
        </form>

        <p className={`text-center text-xs mt-6 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError(''); setSuccessMsg(''); }}
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </Modal>
  );
}
