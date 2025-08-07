import { createClient } from "@supabase/supabase-js";

import {envConfig} from "@/configs/env.ts";

export const supabase = createClient(envConfig.SUPABASE_URL, envConfig.SUPABASE_ANON_KEY, {
    auth: { detectSessionInUrl: true }
});
