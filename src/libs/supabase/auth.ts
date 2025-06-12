import { supabase } from "@/libs/supabaseClient.ts";
import {envConfig} from "@/configs/env.ts";

export const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
};

export const signUpWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    return { data, error };
};

export const signOut = async () => {
    return supabase.auth.signOut();
};

export const getSession = async () => {
    const { data } = await supabase.auth.getSession();
    return data?.session;
};

// 1) Add Google OAuth “signIn” wrapper:
export const signInWithGoogle = async () => {
  // This will redirect the browser to Google's consent screen
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      // Make sure this URL matches one of your “Authorized redirect URLs” in Supabase console
      redirectTo: `${envConfig.PUBLIC_URL}/auth/verify-email`
    }
  });
  return { data, error };
};

// 2) Add a helper to parse the OAuth callback and extract session:
export const handleOAuthCallback = async () => {
  // v2: this will return the session that detectSessionInUrl just parsed
  const { data, error } = await supabase.auth.getSession();
  return { data, error };
};