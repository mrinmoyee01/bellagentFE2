import type { User } from "@supabase/supabase-js";
import type { iUser } from "@/types/authTypes.ts";

export const mapSupabaseUserToiUser = (user: User): iUser | null => {
    if (!user.email) return null;

    return {
        id: user.id,
        email: user.email,
        firstName: user.user_metadata?.firstName || "",
        lastName: user.user_metadata?.lastName || "",
        role: user.app_metadata?.role || "user", // default to "user" if not found
    };
};
