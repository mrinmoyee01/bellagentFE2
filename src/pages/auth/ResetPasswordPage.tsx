import { useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";
import { z } from "zod";
import { CustomInput } from "@/components";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useResetPasswordMutation } from '@/store/api/authApi';
import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";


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
            <div className="min-h-screen flex flex-col items-center justify-center p-4 pt-15 bg-[url('../images/log-bg.svg')] dark:bg-[url('../images/dark-log-bg.svg')] bg-no-repeat bg-top bg-cente">
                <ThemeSwitcher2 className="fixed top-2 md:top-4 right-2 md:right-4"/>
                <div className="w-full max-w-92 space-y-8">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden"/>
                            <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block"/>
                        </a>
                        <h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center">Reset Password</h2>
                        <p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">Set a new password for your account</p>
                    </div>

                    <div className="w-full">
                        <div className="mt-2">
                            {token ? <form className="mb-4" onSubmit={handleSubmit(onSubmit)}>
                                <CustomInput
                                    {...register('password')}
                                    label="New Password"
                                    type="password"
                                    errMsg={errors.password?.message}
                                />
                                <CustomInput
                                    {...register('confirmPassword')}
                                    label="Confirm New Password"
                                    type="password"
                                    errMsg={errors.confirmPassword?.message}
                                />
                                <button disabled={isLoading} type="submit" className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" >
                                        {isLoading ? 'Resetting…' : 'Reset Password'}
                                </button>
                            </form>
                                : <div className="text-center text-sm text-gray-500 dark:text-white">Validating token...</div>}
                            
                        </div>
                    </div>

                    <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                </div>
            </div>
        </>
    );
};

export default ResetPasswordPage;
