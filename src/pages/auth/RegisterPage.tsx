import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, } from 'react-hook-form';
import Slider from "react-slick";

import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2.tsx";
import { CustomInput } from "@/components";
import { pagePaths } from "@/configs/pagePaths";
import { useRegisterMutation } from '@/store/api/authApi';
import { signInWithGoogle } from "@/libs/supabase/auth";
import { storeIntentParamsFromUrl, buildUrlWithStoredParams } from "@/utils/intentIdStorage";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const registerSchema = z.object({
    fullName: z.string()
        .min(2, 'Full name must be at least 2 characters')
        .regex(/^[A-Za-z\s]+$/, 'Full name can only contain letters and spaces'),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
            'Password must contain lowercase, uppercase, number & special char'
        ),
});
type FormValues = z.infer<typeof registerSchema>;


const RegisterWizard = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [registerUser, { isLoading }] = useRegisterMutation()

    const methods = useForm<FormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
        },
    });
    const { trigger, getValues, handleSubmit, register, formState: { errors, } } = methods;

    // Store intentId and plan parameters in localStorage when page loads
    React.useEffect(() => {
        storeIntentParamsFromUrl(searchParams);
    }, [searchParams]);

    const handlerOnSubmit = async () => {
        try {
            console.log('Starting registration process...');
            const ok = await trigger(['fullName', 'email', 'password']);
            if (!ok) {
                console.log('Form validation failed');
                return;
            }
            const { fullName, email, password } = getValues();
            console.log('Form validated, calling API...');
            const result = await registerUser({ fullName, email, password }).unwrap();
            console.log('Registration successful:', result);
            console.log('Navigating to login page...');
            
            // Build login path with stored parameters (intentId stays in localStorage for email verification)
            const loginPath = buildUrlWithStoredParams(pagePaths.auth.login);
            
            console.log('Login path with stored params:', loginPath);
            
            // Try multiple approaches to ensure redirect works
            try {
                navigate(loginPath);
                console.log('React Router navigation completed');
            } catch (navError) {
                console.error('React Router navigation failed:', navError);
                // Fallback to window.location
                window.location.href = loginPath;
                console.log('Window location redirect completed');
            }
        } catch (error) {
            console.log('Registration error:', error)
        }
    }

    const handleGoogleLogin = async () => {
        const { data, error } = await signInWithGoogle();
        if (error) {
            console.error("Google sign-in error:", error);
        }
        console.log(data)
    };

    // SLIDER
    const settings = {
        dots: true,
        infinite: true,
        speed: 2400,
        autoplaySpeed: 6000,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
    };

    return (

        <>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handlerOnSubmit)}>
                    <div className="min-h-screen flex flex-nowrap items-center justify-center md:[align-items:normal] md:justify-normal gap-8 p-4 pt-15 md:pt-4">
                        <ThemeSwitcher2 className="fixed top-2 md:top-7 right-2 md:right-7" />
                        <div className="max-w-90 md:max-w-1/2 w-full md:w-1/2 flex items-center justify-center md:py-15">
                            <div className="w-full max-w-90 space-y-8">
                                <div className="text-center md:text-left">
                                    <a className="inline-flex items-start space-x-2" href="/">
                                        <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
                                        <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block" />
                                    </a>
                                    <h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center md:text-left">Sign up</h2>
                                    <p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">Start your 30-day free trial.</p>
                                </div>

                                <div className="w-full">
                                    <CustomInput label="Full Name"  {...register('fullName')} errMsg={errors.fullName?.message} />
                                    <CustomInput {...register('email')} label="Email" type="email" errMsg={errors.email?.message} />
                                    <CustomInput {...register('password')} label="Password" type="password" errMsg={errors.password?.message} />
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="inline-flex items-center justify-center w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none mt-2"
                                    >
                                        {(isLoading) && (
                                            <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        )}
                                        {isLoading ? 'Submitting...' : 'Get started'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleGoogleLogin}
                                        className="flex items-center justify-center gap-2 w-full py-2 min-h-11 bg-white text-gray-700 font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none border border-gray-300 mt-4"><img src="/images/icons/google-icon.svg" alt="" className="block h-6" /> Sign up with Google</button>

                                    <p className="block text-center text-gray-600 dark:text-white text-sm font-normal mt-8">Already have an account? <Link to={pagePaths.auth.login} className="text-brand-700 font-semibold cursor-pointer hover:underline">Login</Link></p>
                                </div>
                            </div>
                        </div>

                        <div className="w-1/2 min-h-full hidden md:flex items-center justify-center rounded-[20px] px-8 py-16 [background-image:linear-gradient(45deg,_var(--brand-800)_0%,_var(--brand-400)_100%)]">
                            <div className="w-full max-w-[516px]">
                                <Slider {...settings} className="register-slider">
                                    <div>
                                        <div className="block w-full rounded-[20px] overflow-hidden">
                                            <img src="/images/register-image.png" alt="" className="w-full h-auto" />
                                        </div>
                                        <h2 className="text-[24px] font-semibold text-white text-center mt-10">Introducing Proactifi</h2>
                                        <p className="text-sm font-normal text-brand-200 text-center mt-3">Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.</p>
                                    </div>
                                    <div>
                                        <div className="block w-full rounded-[20px] overflow-hidden">
                                            <img src="/images/register-image-2.png" alt="" className="w-full h-auto" />
                                        </div>
                                        <h2 className="text-[24px] font-semibold text-white text-center mt-10">Introducing Proactifi</h2>
                                        <p className="text-sm font-normal text-brand-200 text-center mt-3">Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.</p>
                                    </div>
                                    <div>
                                        <div className="block w-full rounded-[20px] overflow-hidden">
                                            <img src="/images/register-image-3.png" alt="" className="w-full h-auto" />
                                        </div>
                                        <h2 className="text-[24px] font-semibold text-white text-center mt-10">Introducing Proactifi</h2>
                                        <p className="text-sm font-normal text-brand-200 text-center mt-3">Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.</p>
                                    </div>
                                </Slider>
                            </div>
                        </div>

                    </div>
                </form>
            </FormProvider>
        </>
    );

};

export default RegisterWizard;

