// src\pages\auth\RegisterPage.tsx
import { Link, useNavigate } from "react-router-dom";
// import { signUpWithEmail } from "@/libs/supabase/auth";
import { CustomInput } from "@/components";
import { z } from "zod";
import { pagePaths } from "@/configs/pagePaths";
import { useDispatch } from "react-redux";
import { setUser } from "@/store/slices/authSlice";
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useFormContext, type SubmitHandler } from 'react-hook-form';
import { useRegisterMutation } from '@/store/api/authApi';
import { useState } from "react";

const options = {
    roles: ['Sales', 'Marketing', 'Product', 'Engineering', 'Design', 'Other'],
    tasks: [
        'Automated Lead Qualification Agent',
        'AI Sales Assistant for CRM Updates',
        'Outbound Prospecting Email Generator',
    ],
    industries: [
        'Artificial Intelligence', 'E-Commerce', 'Healthcare', 'Finance', 'Retail', 'SaaS',
    ]
};

// Define a validation schema for register form
const registerSchema = z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
            'Password must contain lowercase, uppercase, number & special char'
        ),
    role: z.string().min(1),
    task: z.string().min(1),
    industry: z.string().min(1),
});
type FormValues = z.infer<typeof registerSchema>;

const StepIndicator: React.FC<{ step: number }> = ({ step }) => (
    <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3, 4].map(i => (
            <div
                key={i}
                className={
                    `w-8 h-8 flex items-center justify-center rounded-full border-2 ` +
                    (i === step
                        ? 'border-purple-600 bg-purple-600 text-white'
                        : 'border-gray-300 text-gray-500')
                }
            >{i}</div>
        ))}
    </div>
);

const Step1 = () => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <>
            <div className="mb-6">
                <CustomInput label="Full Name"  {...register('fullName')} errMsg={errors.fullName?.message} />
            </div>
            <div className="mb-6">
                <CustomInput {...register('email')} label="Email" type="email" errMsg={errors.email?.message} />
            </div>
            <div className="mb-6">
                <CustomInput {...register('password')} label="Password" type="password" errMsg={errors.password?.message} />
            </div>
        </>
    );
};

const Step2 = () => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div>
            <h3 className="mb-4 font-medium">What is your role?</h3>
            <div className="space-y-2">
                {options.roles.map(role => (
                    <label key={role} className="flex items-center">
                        <input
                            type="radio"
                            value={role}
                            {...register('role')}
                            className="mr-2"
                        />
                        {role}
                    </label>
                ))}
            </div>
            {errors.role && <p className="text-sm text-red-500">{errors.role.message}</p>}
        </div>
    );
};

const Step3 = () => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div>
            <h3 className="mb-4 font-medium">What task or workflow?</h3>
            <div className="space-y-2">
                {options.tasks.map(task => (
                    <label key={task} className="flex items-center">
                        <input
                            type="radio"
                            value={task}
                            {...register('task')}
                            className="mr-2"
                        />
                        {task}
                    </label>
                ))}
            </div>
            {errors.task && <p className="text-sm text-red-500">{errors.task.message}</p>}
        </div>
    );
};

const Step4 = () => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div>
            <h3 className="mb-4 font-medium">What industry?</h3>
            <div className="space-y-2">
                {options.industries.map(ind => (
                    <label key={ind} className="flex items-center">
                        <input
                            type="radio"
                            value={ind}
                            {...register('industry')}
                            className="mr-2"
                        />
                        {ind}
                    </label>
                ))}
            </div>
            {errors.industry && <p className="text-sm text-red-500">{errors.industry.message}</p>}
        </div>
    );
};

const RegisterWizard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const methods = useForm<FormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onTouched',
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
            role: '',
            task: '',
            industry: ''
        }
    });
    const { handleSubmit, trigger } = methods;
    const [registerUser, { isLoading }] = useRegisterMutation();



    const onNext = async () => {
        let fields: Array<keyof FormValues> = [];
        if (step === 1) fields = ['fullName', 'email', 'password'];
        if (step === 2) fields = ['role'];
        if (step === 3) fields = ['task'];
        if (step === 4) fields = ['industry'];
        const valid = await trigger(fields);
        if (valid && step < 4) setStep(step + 1);
    };

    const onBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const handlerOnSubmit: SubmitHandler<FormValues> = async (data) => {
        return
        try {
            const { user, accessToken } = await registerUser(data).unwrap();
            if (user && accessToken) dispatch(setUser({ user, token: accessToken }));

            navigate(pagePaths.dashboard.subscriber, { replace: true });
        } catch (err) {
            console.error('Registration failed:', err);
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
                                <FormProvider {...methods}>
                                    <form onSubmit={handleSubmit(handlerOnSubmit)}>

                                        <StepIndicator step={step} />

                                        {step === 1 && <Step1 />}
                                        {step === 2 && <Step2 />}
                                        {step === 3 && <Step3 />}
                                        {step === 4 && <Step4 />}

                                        <div className="mt-8 flex justify-between">
                                            {step > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={onBack}
                                                    className="px-4 py-2 border rounded"
                                                >Back</button>
                                            )}
                                            {step < 4 ? (
                                                <button
                                                    type="button"
                                                    onClick={onNext}
                                                    className="px-4 py-2 bg-purple-600 text-white rounded"
                                                >Next</button>
                                            ) : (
                                                <button
                                                    type="submit"
                                                    disabled={isLoading}
                                                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
                                                >
                                                    {isLoading ? 'Creating…' : 'Create Account'}
                                                </button>
                                            )}
                                        </div>
                                        <div className="text-sm text-center text-gray-600 dark:text-gray-300 mt-2">
                                            Already have an account?{" "}
                                            <Link to={pagePaths.auth.login} className="text-blue-500 hover:underline">
                                                Login
                                            </Link>
                                        </div>
                                    </form>
                                </FormProvider>
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                </div>
            </div>

        </>
    );

};

export default RegisterWizard;
