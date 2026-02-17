import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Замени на свои данные из Supabase
const supabaseUrl = 'https://ezsgawusnhykqruvkttt.supabase.co';
const supabaseAnonKey = 'sb_publishable_bq0ys2lIvrhIFa3JlkCHkg_I3rtLZo2';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});