import { Link, useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";
import { z } from "zod";
import { CustomInput } from "@/components";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useForgotPasswordMutation } from '@/store/api/authApi';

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
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <div className="bg-gradient-to-r from-brand-blue to-brand-purple rounded-md w-10 h-10 flex items-center justify-center text-white font-bold text-xl hidden">B</div>
                            <span className="font-bold text-xl">Bellagent</span>
                        </a>
                        <h2 className="mt-6 text-2xl font-bold">Forgot Password?</h2>
                        <p className="mt-2 text-sm text-gray-500">Enter your email to receive a password reset link</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <div className="w-full">
                            <div className="mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" style={{ animationDuration: '0s' }}>
                                <form className="mb-4" onSubmit={handleSubmit(onSubmit)}>
                                    <div className="mb-6">
                                        <CustomInput
                                            {...register('email')}
                                            label="Email"
                                            type="email"
                                            placeholder="Enter your email"
                                            errMsg={errors.email?.message}
                                        />
                                    </div>
                                    <button disabled={isLoading} type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition" >
                                          {isLoading ? 'Sending…' : 'Send Reset Link'}
                                    </button>
                                    <div className="text-sm mt-4 text-center">
                                        <Link to={pagePaths.auth.login} className="text-blue-500 underline">Back to login</Link>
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
