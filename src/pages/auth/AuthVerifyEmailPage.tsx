import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { supabase } from "@/libs/supabaseClient.ts";
import { setUser } from "@/store/slices/authSlice";
import { pagePaths } from "@/configs/pagePaths";
import type { iUser } from "@/types/authTypes";
import { type typeUserRole, USER_ROLES } from "@/helpers/constants";
import { buildUrlWithStoredParams } from "@/utils/intentIdStorage";

const AuthVerifyEmailPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            const hashParams = new URLSearchParams(window.location.hash.substring(1));

            // Step 1: Check for errors returned from Supabase
            const errorCode = hashParams.get("error");
            const errorDesc = hashParams.get("error_description");

            if (errorCode) {
                setStatus("error");
                setErrorMessage(decodeURIComponent(errorDesc || "Unknown error occurred. Please try again."));
                return;
            }

            // Step 2: Handle token from URL hash
            const { data, error } = await supabase.auth.getSession();

            if (error) {
                setStatus("error");
                setErrorMessage(error.message || "Unexpected error during authentication");
                return;
            }

            const session = data?.session;
            if (!session || !session.user?.email) {
                setStatus("error");
                setErrorMessage("Invalid session or missing user email.");
                return;
            }


            const supUser = session.user;
            const metadata = supUser.user_metadata as Record<string, any> | undefined;
            const roleFromMeta: typeUserRole = (metadata?.role as iUser["role"]) ?? USER_ROLES.SUBSCRIBER;

            const appUser: iUser = {
                id: supUser.id,
                email: supUser.email!,
                role: roleFromMeta,
                fullName: metadata?.full_name,
                isVerified: true,
                // Set default values for new required fields
                isOnboarded: false,
                isQuestionnairesCompleted: false,
                hasProfile: false
            };

            // Store user + token in Redux
            dispatch(setUser({ user: appUser, token: session.access_token }));
            
            // Save to localStorage for persistence
            localStorage.setItem('bellagent_token', session.access_token);
            localStorage.setItem('bellagent_user', JSON.stringify(appUser));

            // Redirect based on role with stored intentId parameters
            if (roleFromMeta === USER_ROLES.ADMIN) {
                const adminUrl = buildUrlWithStoredParams(pagePaths.dashboard.admin);
                navigate(adminUrl, { replace: true });
            } else {
                const subscriberUrl = buildUrlWithStoredParams(pagePaths.dashboard.subscriber);
                navigate(subscriberUrl, { replace: true });
            }

            // Note: Don't clear stored parameters here - they will be used by dashboard resolve API

            setStatus("success");
        })();
    }, [dispatch, navigate]);

    if (status === "loading") {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-300 text-sm">Verifying your session…</p>
                </div>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
                <div className="text-center max-w-md px-6 py-8 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-xl shadow-sm">
                    <h2 className="text-xl font-semibold text-red-700 dark:text-red-400 mb-2">Authentication Failed</h2>
                    <p className="text-xs text-red-600 dark:text-red-500 mb-6">{errorMessage}</p>
                    <button
                        onClick={() => navigate(pagePaths.auth.login)}
                        className="inline-flex items-center justify-center px-4 py-2 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-lg transition cursor-pointer outline-none"
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        );
    }

    return null;
};

export default AuthVerifyEmailPage;
