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
        <div className="space-y-6 max-w-md mx-auto mt-8">
            <h1 className="text-2xl font-bold text-center">Sign Up</h1>
            {error && <p className="text-red-500">{error}</p>}
            {message && <p className="text-green-600">{message}</p>}
            <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
            <button onClick={handleRegister}>Create Account</button>
            <div className="text-sm mt-4">
                Already have an account? <Link to="/auth/login" className="text-blue-500 underline">Login</Link>
            </div>
        </div>
    );
};

export default RegisterPage;
