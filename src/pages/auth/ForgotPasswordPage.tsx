import { useState } from "react";
import { supabase } from "@/libs/supabaseClient.ts";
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
        <>
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <div className="bg-gradient-to-r from-brand-blue to-brand-purple rounded-md w-10 h-10 flex items-center justify-center text-white font-bold text-xl hidden">B</div>
                            <span className="font-bold text-xl">Bellagent</span>
                        </a>
                        <h2 className="mt-6 text-2xl font-bold">Reset Your Password</h2>
                        <p className="mt-2 text-sm text-gray-500">Enter your email to receive a password reset link</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <div className="w-full">
                            <div className="mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" style={{ animationDuration: '0s' }}>
                                <form className="mb-4">
                                    {error && <p className="text-red-500">{error}</p>}
                                    {message && <p className="text-green-600">{message}</p>}
                                    <div className="mb-6">
                                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block">Email</label>
                                        <input
                                            type="email" 
                                            placeholder="Enter your email" 
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-whit dark:bg-neutral-700 text-gray-800 dark:text-white"
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>   
                                    <button 
                                    onClick={handleReset}
                                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
                                    >
                                        Send Reset Link
                                    </button>
                                    <div className="text-sm mt-4 text-center">
                                        <Link to="/auth/login" className="text-blue-500 underline">Back to login</Link>
                                    </div>                                    
                                </form>
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                </div>
            </div>
        </>
    );
};

export default ForgotPasswordPage;
