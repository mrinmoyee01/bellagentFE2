import { supabase } from "@/libs/supabaseClient.ts";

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
