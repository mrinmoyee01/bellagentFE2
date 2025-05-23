import { useState } from "react";
import { Link } from "react-router-dom";
import { signUpWithEmail } from "@/lib/supabase/auth";

const RegisterPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleRegister = async () => {
        const { error } = await signUpWithEmail(email, password);
        if (error) {
            setError(error.message);
        } else {
            setMessage("Please check your email to confirm your account.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-neutral-900 px-4">
            <div className="w-full max-w-md bg-white dark:bg-neutral-800 rounded-lg shadow-md p-8 space-y-6">
                <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-white">Create an account</h1>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {message && <p className="text-green-600 text-sm text-center">{message}</p>}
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
                    onClick={handleRegister}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
                >
                    Create Account
                </button>
                <div className="text-sm text-center text-gray-600 dark:text-gray-300">
                    Already have an account?{" "}
                    <Link to="/auth/login" className="text-blue-500 hover:underline">
                        Login
                    </Link>
                </div>
            </div>
        </div>
    );

};

export default RegisterPage;
