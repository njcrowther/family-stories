/**
 * Auth hook — Phase I stub.
 * Supabase Auth will be wired here in Phase II when account creation is built out.
 * For now, returns no-op functions and null user.
 */

import { useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function signUp(email, password) {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with Supabase Auth in Phase II
      // const { data, error } = await supabase.auth.signUp({ email, password });
      console.log('[auth] signUp stub — Supabase not yet configured');
      setUser({ email });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email, password) {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with Supabase Auth
      console.log('[auth] signIn stub — Supabase not yet configured');
      setUser({ email });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    setUser(null);
  }

  return { user, loading, error, signUp, signIn, signOut };
}
