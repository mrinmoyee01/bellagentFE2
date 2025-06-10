import { useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import { signUpWithEmail } from "@/lib/supabase/auth";
import z from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {useSignupMutation} from "@/store/api/authApi.ts";
import {useForm} from "react-hook-form";

const signupSchema = z.object({
    fullName: z.string().min(1, "Full name is required"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    phone: z.string().min(10, "Phone is required"),
});

type SignupFormData = z.infer<typeof signupSchema>;

const RegisterPage = () => {
    const navigate = useNavigate();
    const [signup, { isLoading }] = useSignupMutation();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
    });

    const onSubmit = async (data: SignupFormData) => {
        console.log("Submitted...")
        try {
            const result = await signup(data).unwrap();

            if (!result.success || !result.data) {
                setError("root", { message: "Unexpected signup failure." });
                return;
            }

            navigate("/auth/login");
        } catch (err: any) {
            if (err.fields) {
                Object.entries(err.fields).forEach(([field, message]) => {
                    setError(field as keyof SignupFormData, { message });
                });
            } else {
                setError("root", { message: err.message || "Signup failed." });
            }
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
                        <h2 className="mt-6 text-2xl font-bold">Welcome to Bellagent.com</h2>
                        <p className="mt-2 text-sm text-gray-500">Build, deploy, and monetize your AI assistants</p>                        
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <div className="mb-6">
                            <button className="whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-gray-200 hover:border-blue-300 bg-white hover:bg-blue-50 hover:shadow-sm h-10 px-4 py-2 w-full flex items-center justify-center gap-2">
                            <svg data-lov-id="src/pages/Auth.tsx:391:18" data-lov-name="svg" data-component-path="src/pages/Auth.tsx" data-component-line="391" data-component-file="Auth.tsx" data-component-name="svg" data-component-content="%7B%22className%22%3A%22h-5%20w-5%22%7D" viewBox="0 0 24 24" className="h-5 w-5">
                                <path data-lov-id="src/pages/Auth.tsx:392:20" data-lov-name="path" data-component-path="src/pages/Auth.tsx" data-component-line="392" data-component-file="Auth.tsx" data-component-name="path" data-component-content="%7B%7D" fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"></path>
                                <path data-lov-id="src/pages/Auth.tsx:396:20" data-lov-name="path" data-component-path="src/pages/Auth.tsx" data-component-line="396" data-component-file="Auth.tsx" data-component-name="path" data-component-content="%7B%7D" fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"></path>
                                <path data-lov-id="src/pages/Auth.tsx:400:20" data-lov-name="path" data-component-path="src/pages/Auth.tsx" data-component-line="400" data-component-file="Auth.tsx" data-component-name="path" data-component-content="%7B%7D" fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"></path>
                                <path data-lov-id="src/pages/Auth.tsx:404:20" data-lov-name="path" data-component-path="src/pages/Auth.tsx" data-component-line="404" data-component-file="Auth.tsx" data-component-name="path" data-component-content="%7B%7D" fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"></path>
                            </svg>
                            Continue with Google
                            </button>
                        </div>

                        <div className="relative mb-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-gray-300"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-gray-500">Or continue with</span>
                            </div>
                        </div>

                        <div className="w-full">
                            <div className="h-10 items-center justify-center rounded-md bg-gray-100 p-1 grid grid-cols-2 mb-6" style={{ outline: 'none' }}>
                                <button type="button" role="tab" aria-selected="true" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm">Sign In</button>
                                <button type="button" role="tab" aria-selected="false" className="bg-white inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm">Sign Up</button>
                            </div>

                            <div className="mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" style={{ animationDuration: '0s' }}>
                                <form onSubmit={handleSubmit(onSubmit)}>
                                    {errors.root && <p className="text-red-500 text-sm text-center">{errors.root.message}</p>}

                                    <div className="mb-6">
                                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block">Full Name</label>
                                        <input
                                            type="text"
                                            placeholder="Full Name"
                                            {...register("fullName")}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white"
                                        />
                                        {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
                                    </div>
                                    <div className="mb-6">
                                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block">Email</label>
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            {...register("email")}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white"
                                        />
                                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                                    </div>
                                    <div className="mb-6">
                                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
                                        <input
                                            type="password"
                                            placeholder="Password"
                                            {...register("password")}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white"
                                        />
                                        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Creating..." : "Create Account"}
                                    </button>
                                    <div className="text-sm text-center text-gray-600 dark:text-gray-300 mt-2">
                                        Already have an account?{" "}
                                        <Link to="/auth/login" className="text-blue-500 hover:underline">
                                            Login
                                        </Link>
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

export default RegisterPage;
