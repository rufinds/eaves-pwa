// Side-effect import: provides the URL / URLSearchParams APIs that supabase-js
// needs on React Native (Hermes). Must stay the first import.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (supabaseUrl === undefined || supabaseUrl === '' || supabaseAnonKey === undefined || supabaseAnonKey === '') {
  throw new Error(
    'Missing Supabase configuration. Copy .env.example to .env and fill in ' +
      'EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.',
  );
}

/**
 * Supabase client. Only the public anon key is used here; what it may read is
 * decided by the RLS policies in the database.
 *
 * Session storage differs per platform:
 * - native (Android/iOS): AsyncStorage, because localStorage does not exist.
 * - web: supabase-js default (localStorage). Passing `undefined` keeps the
 *   static web export (rendered in Node) safe, since AsyncStorage's web
 *   implementation touches `window` and would fail during that render.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});