import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Link } from "react-router-dom";

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleReset = async () => {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) {
            setError(error.message);
        } else {
            setMessage("Password reset link sent to your email.");
        }
    };

    return (
        <div className="space-y-6 max-w-md mx-auto mt-8">
            <h1 className="text-2xl font-bold text-center">Forgot Password</h1>
            {error && <p className="text-red-500">{error}</p>}
            {message && <p className="text-green-600">{message}</p>}
            <input type="email" placeholder="Enter your email" onChange={(e) => setEmail(e.target.value)} />
            <button onClick={handleReset}>Send Reset Link</button>
            <div className="text-sm mt-4">
                <Link to="/auth/login" className="text-blue-500 underline">Back to login</Link>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
