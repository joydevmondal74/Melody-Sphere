export const appConfig = {
  supabaseUrl: (process.env.REACT_APP_SUPABASE_URL || "").trim(),
  supabaseAnonKey: (process.env.REACT_APP_SUPABASE_ANON_KEY || "").trim(),
};

export const isSupabaseConfigured =
  Boolean(appConfig.supabaseUrl) && Boolean(appConfig.supabaseAnonKey);
