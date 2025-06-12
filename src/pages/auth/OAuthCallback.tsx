import { useEffect } from "react";
import { handleOAuthCallback } from "@/libs/supabase/auth";
import { useDispatch } from "react-redux";
import { setUser } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";
import type { iUser } from "@/types/authTypes";
import { USER_ROLES } from "@/helpers/constants";

const OAuthCallback = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        (async () => {
            const { data, error } = await handleOAuthCallback();
            if (error) {
                console.error("OAuth callback error:", error);
                return;
            }
            const session = data?.session;
            if (session) {

                const supUser = session.user;
                if (!supUser.email) {
                    console.error("No email in OAuth session.user");
                    return;
                }

                const metadata = supUser.user_metadata as Record<string, any> | undefined;
                const roleFromMeta = (metadata?.role as iUser["role"]) ?? USER_ROLES.SUBSCRIBER;

                const appUser: iUser = {
                    id: supUser.id,
                    email: supUser.email,
                    role: roleFromMeta,
                    firstName: metadata?.firstName,
                    lastName: metadata?.lastName,
                };

                // store user + token in Redux
                dispatch(setUser({ user: appUser, token: session.access_token }));
                // redirect based on role
                const role = (session.user.user_metadata as any)?.role;
                if (role === "ADMIN") {
                    navigate(pagePaths.dashboard.admin, { replace: true });
                } else {
                    navigate(pagePaths.dashboard.subscriber, { replace: true });
                }
            }
        })();
    }, [dispatch, navigate]);

    return <div className="p-8 text-center">Logging you in…</div>;
};

export default OAuthCallback;
