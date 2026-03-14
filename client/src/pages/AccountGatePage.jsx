/**
 * AccountGatePage — modal-style page triggered when user wants to save.
 * Phase I stub: shows the UI but uses the useAuth stub.
 * Full Supabase wiring in Phase II.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function AccountGatePage() {
  const navigate = useNavigate();
  const { signUp, signIn, loading, error } = useAuth();
  const [mode, setMode] = useState('signup'); // 'signup' | 'signin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    try {
      if (mode === 'signup') {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      navigate(-1); // Return to previous page
    } catch (err) {
      setLocalError(err.message);
    }
  }

  const displayError = localError || error;

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-parchment-100 mb-4">
              <span className="text-2xl">🔐</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-bark-900">
              {mode === 'signup' ? 'Create an account' : 'Welcome back'}
            </h2>
            <p className="font-sans text-sm text-bark-400 mt-1">
              {mode === 'signup'
                ? 'Save your stories to read again any time.'
                : 'Sign in to access your story library.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
              />
            </div>

            <div>
              <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="At least 8 characters"
                className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
              />
            </div>

            {displayError && (
              <p className="font-sans text-sm text-red-500">{displayError}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  {mode === 'signup' ? 'Creating account…' : 'Signing in…'}
                </>
              ) : (
                mode === 'signup' ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          {/* Toggle */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setMode(m => m === 'signup' ? 'signin' : 'signup')}
              className="font-sans text-sm text-bark-400 hover:text-bark-600 transition-colors"
            >
              {mode === 'signup'
                ? 'Already have an account? Sign in'
                : 'Need an account? Sign up'}
            </button>
          </div>
        </div>

        {/* Skip */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="font-sans text-sm text-bark-300 hover:text-bark-500 transition-colors"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
