import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Upgrade the anonymous session to a real account.
   * The user_id stays the same — all existing data transfers automatically.
   */
  async function signUp(email, password) {
    setLoading(true);
    setError(null);
    try {
      if (supabase) {
        const { data, error: err } = await supabase.auth.updateUser({ email, password });
        if (err) throw err;
        setUser(data.user);
      } else {
        console.log('[auth] signUp stub — Supabase not configured');
        setUser({ email });
      }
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
      if (supabase) {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        setUser(data.user);
      } else {
        console.log('[auth] signIn stub — Supabase not configured');
        setUser({ email });
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  }

  return { user, loading, error, signUp, signIn, signOut };
}
