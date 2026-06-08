import { createClient } from "@supabase/supabase-js";

// ⚠️ Replace these with your actual Supabase project credentials
// You can find them at: https://supabase.com/dashboard → Project Settings → API
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://YOUR_PROJECT_ID.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "YOUR_ANON_KEY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
