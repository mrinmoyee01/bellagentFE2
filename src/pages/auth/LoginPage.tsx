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
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-neutral-900 px-4">
            <div className="w-full max-w-md bg-white dark:bg-neutral-800 rounded-lg shadow-md p-8 space-y-6">
                <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-white">Login</h1>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <input
                    type="email"
                    placeholder="Email"
                    className="w-full px-4 py-2 border rounded-md bg-gray-100 dark:bg-neutral-700 text-gray-800 dark:text-white"
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Password"
                    className="w-full px-4 py-2 border rounded-md bg-gray-100 dark:bg-neutral-700 text-gray-800 dark:text-white"
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button
                    onClick={handleLogin}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
                >
                    Login
                </button>
            </div>
        </div>
    );
};

export default LoginPage;
