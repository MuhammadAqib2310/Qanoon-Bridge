import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tccblikqwjptonszfdkb.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjY2JsaWtxd2pwdG9uc3pmZGtiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMTUwNDcsImV4cCI6MjA5MjU5MTA0N30.MIwlMPf5hR9ut0v2Wdsn9UXxPKgufzjJXwrfZZXL-5g';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
