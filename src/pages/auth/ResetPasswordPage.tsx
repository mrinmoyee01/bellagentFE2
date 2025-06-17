import { useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";
import { z } from "zod";
import { CustomInput } from "@/components";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useResetPasswordMutation } from '@/store/api/authApi';
import {useEffect, useState} from "react";
import {toast} from "react-toastify";


const resetPasswordSchema = z.object({
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
            "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"
        ),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
type ResetForm = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState<string | null>(null);

    const [resetPassword, { isLoading }] = useResetPasswordMutation();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetForm>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { password: '', confirmPassword: '' },
    });

    const onSubmit: SubmitHandler<ResetForm> = async ({ password }) => {
        if (!token) {
            toast.error('Reset token missing. Please try again.');
            return;
        }

        try {
            await resetPassword({ token, password }).unwrap();
            navigate(pagePaths.auth.login, { replace: true });
        } catch (err) {
            console.error('Reset failed:', err);
        }
    };

    useEffect(() => {
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const error = hashParams.get('error');
        const errorDescription = hashParams.get('error_description');

        if (error) {
            toast.error(errorDescription || 'Invalid or expired reset link.');
            navigate(pagePaths.auth.forgotPassword, { replace: true });
        } else {
            const accessToken = hashParams.get('access_token');
            if (accessToken) {
                setToken(accessToken);
            } else {
                toast.error('No token found. Please request a new password reset link.');
                navigate(pagePaths.auth.forgotPassword, { replace: true });
            }
        }
    }, []);

    return (
        <>
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <div className="bg-gradient-to-r from-brand-blue to-brand-purple rounded-md w-10 h-10 flex items-center justify-center text-white font-bold text-xl hidden">B</div>
                            <span className="font-bold text-xl">Bellagent</span>
                        </a>
                        <h2 className="mt-6 text-2xl font-bold">Reset Password</h2>
                        <p className="mt-2 text-sm text-gray-500">Set a new password for your account</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <div className="w-full">
                            <div className="mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" style={{ animationDuration: '0s' }}>
                                {token ? <form className="mb-4" onSubmit={handleSubmit(onSubmit)}>
                                    <div className="mb-6">
                                        <CustomInput
                                            {...register('password')}
                                            label="New Password"
                                            type="password"
                                            errMsg={errors.password?.message}
                                        />
                                    </div>
                                    <div className="mb-6">
                                        <CustomInput
                                            {...register('confirmPassword')}
                                            label="Confirm New Password"
                                            type="password"
                                            errMsg={errors.confirmPassword?.message}
                                        />
                                    </div>
                                    <button disabled={isLoading} type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition" >
                                         {isLoading ? 'Resetting…' : 'Reset Password'}
                                    </button>
                                </form>
                                    : <div className="text-center text-sm text-gray-500">Validating token...</div>}
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                </div>
            </div>
        </>
    );
};

export default ResetPasswordPage;
