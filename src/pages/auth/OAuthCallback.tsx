import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { handleOAuthCallback } from "@/libs/supabase/auth";
import { setUser } from "@/store/slices/authSlice";


const OAuthCallback = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        (async () => {
            const { data, error } = await handleOAuthCallback();
            if (error) return console.error(error);

            const supaToken = data?.session?.access_token;
            if (!supaToken) return;

            // 3) Exchange Supabase token for your NestJS JWT
            const res = await fetch("/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ supaToken }),
            });
            const body = await res.json();
            // { token: string, user: {…} }
            dispatch(setUser({ user: body.user, token: body.token }));
            
            // Save to localStorage for persistence
            localStorage.setItem('bellagent_token', body.token);
            localStorage.setItem('bellagent_user', JSON.stringify(body.user));
            
            // Navigate to dashboard
            navigate('/dashboard', { replace: true });

        })();
    }, [dispatch, navigate]);

    return <div className="p-8 text-center">Logging you in…</div>;
};

export default OAuthCallback;
