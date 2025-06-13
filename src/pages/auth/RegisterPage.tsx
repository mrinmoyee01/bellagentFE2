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

// Define a validation schema for register form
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
    role: z.string().min(1),
    task: z.string().min(1),
    industry: z.string().min(1),
});
type FormValues = z.infer<typeof registerSchema>;

const Step1 = ({ onNext }: { onNext: () => void }) => {
    const { register, formState: { errors, isValid  } } = useFormContext<FormValues>();
    return (
        <>
            <div className="min-h-screen flex flex-nowrap gap-8 p-4">
                <div className="w-1/2 flex items-center justify-center">
                    <div className="w-full max-w-90 space-y-8">
                        <div className="text-left">
                            <a className="inline-flex items-start space-x-2" href="/">
                                <img src="../images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                            </a>
                            <h2 className="mt-6 text-[30px] leading-[38px] font-semibold text-left">Sign up</h2>
                            <p className="mt-2.5 text-md leading-[24px] text-gray-600 font-normal">Start your 30-day free trial.</p>
                        </div>

                        <div className="w-full">
                            <CustomInput label="Full Name"  {...register('fullName')} errMsg={errors.fullName?.message} />
                            <CustomInput {...register('email')} label="Email" type="email" errMsg={errors.email?.message} />
                            <CustomInput {...register('password')} label="Password" type="password" errMsg={errors.password?.message} />
                            <button
                                type="button"
                                onClick={onNext}
                                className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none mt-2"
                                >Get started</button>
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 w-full py-2 min-h-11 bg-white text-gray-700 font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none border border-gray-300 mt-4"><img src="../images/icons/google-icon.svg" alt="" className="block h-6" /> Sign up with Google</button>

                            <p className="block text-center text-gray-600 text-sm font-normal mt-8">Already have an account? <Link to={pagePaths.auth.login} className="text-brand-700 font-semibold cursor-pointer hover:underline">Login</Link></p>
                        </div>
                    </div>
                </div>

                <div className="w-1/2 flex items-center justify-center bg-brand-800 rounded-[20px] p-8">
                    <div className="max-w-[516px]">
                        <div className="block w-full rounded-[20px] overflow-hidden">
                            <img src="../images/register-image.png" alt="" className="w-full h-auto" />
                        </div>
                        <h2 className="text-[24px] font-semibold text-white text-center mt-10">Introducing Proactifi</h2>
                        <p className="text-sm font-normal text-brand-200 text-center mt-3">Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.</p>
                    </div>
                </div>

            </div>
        </>
    );
};

const Step2 = ({ onNext }: { onNext: () => void }) => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div className="min-h-screen p-4">
            <div className="block max-w-[996px] mx-auto">
                <div className="text-center">
                    <a className="inline-flex items-center space-x-2" href="/">
                        <img src="../images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                    </a>
                </div>
                <div className="flex justify-center mt-16">
                    <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-8  before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)]">
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">1</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">2</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8">What is your role?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search" />
                    </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2.5 justify-center items-start mt-7">
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Sales</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Marketing</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400  text-white bg-brand-600">Product</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Leadership</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Engineering</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Design</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">People</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Finance</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Legal</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Support</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">IT</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Data</button>
                    <button className="inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 hover:bg-gray-100">Other</button>
                </div>

                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold">Product</h3>
                <div className="flex flex-wrap items-start mx-[-15px]">
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Analyst
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Principal Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Associate Product Manager (APM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Director of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Manager (PM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Head of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Senior Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> VP of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Technical Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Chief Product Officer (CPO)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Group Product Manager
                        </label>
                    </div>
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onNext}
                        type="button"
                        className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                </div>
            </div>
        </div>
    );
};

const Step3 = ({ onNext }: { onNext: () => void }) => {
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div className="min-h-screen p-4">
            <div className="block max-w-[996px] mx-auto">
                <div className="text-center">
                    <a className="inline-flex items-center space-x-2" href="/">
                        <img src="../images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                    </a>
                </div>
                <div className="flex justify-center mt-16">
                    <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-8  before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)]">
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">1</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">2</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8">What task or workflow do you want your Ai agent to handle ?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search" />
                    </div>
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold">Select One</h3>
                <div className="flex flex-wrap items-start mx-[-15px]">
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Analyst
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Principal Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Associate Product Manager (APM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Director of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Manager (PM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Head of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Senior Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> VP of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Technical Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Chief Product Officer (CPO)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Group Product Manager
                        </label>
                    </div>
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onNext}
                        type="button"
                        className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                </div>
            </div>
        </div>
    );
};

const Step4 = (props: any) => {
    const { onNext } = props
    const { register, formState: { errors } } = useFormContext<FormValues>();
    return (
        <div className="min-h-screen p-4">
            <div className="block max-w-[996px] mx-auto">
                <div className="text-center">
                    <a className="inline-flex items-center space-x-2" href="/">
                        <img src="../images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                    </a>
                </div>
                <div className="flex justify-center mt-16">
                    <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-8  before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)]">
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">1</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">2</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8"> What industry do u work in?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search" />
                    </div>
                </div>
                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold">Select One</h3>
                <div className="flex flex-wrap items-start mx-[-15px]">
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Analyst
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Principal Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Associate Product Manager (APM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Director of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Product Manager (PM)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Head of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Senior Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> VP of Product
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Technical Product Manager
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Chief Product Officer (CPO)
                        </label>
                    </div>
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Group Product Manager
                        </label>
                    </div>
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onNext}
                        type="button"
                        className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                </div>
            </div>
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
            fullName: 'Souvik Mondal',
            email: 'sou@vik.com',
            password: 'P@$$w0rd',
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
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handlerOnSubmit)}>
                    {step === 1 && <Step1 onNext={onNext} />}
                    {step === 2 && <Step2 onNext={onNext} />}
                    {step === 3 && <Step3 onNext={onNext} />}
                    {step === 4 && <Step4 onNext={handlerOnSubmit} />}
                </form>
            </FormProvider>
        </>
    );

};

export default RegisterWizard;
