import { Link, useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";
import { z } from "zod";
import { CustomInput } from "@/components";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useForgotPasswordMutation } from '@/store/api/authApi';
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email address"),
});
type ForgotForm = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage = () => {
    const navigate = useNavigate();

    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotForm>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: '' },
    });

    const onSubmit: SubmitHandler<ForgotForm> = async ({ email }) => {
        try {
            await forgotPassword({ email }).unwrap();
            navigate(pagePaths.auth.login, { replace: true });
        } catch (err) {
            console.error('Forgot password failed:', err);
        }
    };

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
                        <h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center">Forgot Password?</h2>
                        <p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">Enter your email to receive a password reset link</p>
                    </div>
                    <div className="w-full">
                        <div className="mt-2">
                            <form className="mb-4" onSubmit={handleSubmit(onSubmit)}>
                                <CustomInput
                                    {...register('email')}
                                    label="Email"
                                    type="email"
                                    placeholder="Enter your email"
                                    errMsg={errors.email?.message}
                                />
                                <button disabled={isLoading} type="submit" className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" >
                                        {isLoading ? 'Sending…' : 'Send Reset Link'}
                                </button>
                                <p className="block text-center text-gray-600 dark:text-white text-sm font-normal mt-8">
                                    <Link to={pagePaths.auth.login} className="text-brand-700 font-semibold cursor-pointer hover:underline">Back to login</Link>
                                </p>
                            </form>
                        </div>
                    </div>

                    <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                </div>
            </div>
        </>
    );
};

export default ForgotPasswordPage;
