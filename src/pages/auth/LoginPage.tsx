import { useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "@/store/slices/authSlice";
import { signInWithEmail } from "@/lib/supabase/auth";
import { useNavigate } from "react-router-dom";
import {mapSupabaseUserToiUser} from "@/lib/supabase/userMapper.ts";

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogin = async () => {
        const { data, error } = await signInWithEmail(email, password);
        if (error) {
            setError(error.message);
        } else {
            const supabaseUser = data.user;
            const token = data.session?.access_token;

            if (!supabaseUser || !token) {
                setError("Login failed: Missing user or token.");
                return;
            }

            const mappedUser = mapSupabaseUserToiUser(supabaseUser);
            if (!mappedUser) {
                setError("Email not found in Supabase user.");
                return;
            }

            dispatch(setUser({ user: mappedUser, token }));
            navigate("/dashboard");
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Login</h1>
            {error && <p className="text-red-500">{error}</p>}
            <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
            <button onClick={handleLogin}>Login</button>
        </div>
    );
};

export default LoginPage;
