/**
 * Supabase client — optional.
 * Returns null if SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not configured.
 * Once set, provides the service-role client for backend operations.
 */

let _client = null;

function getSupabase() {
  if (_client) return _client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null;

  let createClient;
  try {
    ({ createClient } = require('@supabase/supabase-js'));
  } catch {
    console.warn('[supabase] @supabase/supabase-js not installed');
    return null;
  }

  _client = createClient(url, key, {
    auth: { persistSession: false },
  });

  console.log('[supabase] Connected to', url);
  return _client;
}

module.exports = { getSupabase };
