import { Link, useNavigate } from "react-router-dom";
import { CustomInput } from "@/components";
import { z } from "zod";
import { pagePaths } from "@/configs/pagePaths";
import { useDispatch } from "react-redux";
import { setUser } from "@/store/slices/authSlice";
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useFormContext, type SubmitHandler } from 'react-hook-form';
import { useRegisterMutation } from '@/store/api/authApi';
import { useEffect, useState } from "react";
import { useGetAiTasksQuery, useGetIndustriesQuery, useGetJobCategoriesQuery } from "@/store/api/masterDataApi";
import { signInWithGoogle } from "@/libs/supabase/auth";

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
    role: z.string({
        required_error: "Please select any one",
        invalid_type_error: "Please select any one",
    }).min(1, "Please select any one"),
    category: z.string({
        required_error: "Please pick a category",
        invalid_type_error: "Please pick a category",
    })
        .min(1, "Please pick a category"),

    task: z.string({
        required_error: "Please select any one",
        invalid_type_error: "Please select any one",
    }).min(1, "Please select any one"),
    industry: z.string({
        required_error: "Please select any one",
        invalid_type_error: "Please select any one",
    }).min(1, "Please select any one"),
});
type FormValues = z.infer<typeof registerSchema>;

const Step1 = ({ onNext }: { onNext: () => void }) => {
    const { register, formState: { errors, } } = useFormContext<FormValues>();

    const handleGoogleLogin = async () => {
        const { data, error } = await signInWithGoogle();
        if (error) {
            console.error("Google sign-in error:", error);
        }
    };

    return (
        <>
            <div className="min-h-screen flex flex-nowrap items-center justify-center md:items-start md:justify-start gap-8 p-4">
                <div className="max-w-90 md:max-w-1/2 w-full md:w-1/2 flex items-center justify-center">
                    <div className="w-full max-w-90 space-y-8">
                        <div className="text-center md:text-left">
                            <a className="inline-flex items-start space-x-2" href="/">
                                <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden"/>
                                <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block"/>
                            </a>
                            <h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center md:text-left">Sign up</h2>
                            <p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">Start your 30-day free trial.</p>
                        </div>

                        <div className="w-full">
                            <CustomInput label="Full Name"  {...register('fullName')} errMsg={errors.fullName?.message} />
                            <CustomInput {...register('email')} label="Email" type="email" errMsg={errors.email?.message} />
                            <CustomInput {...register('password')} label="Password" type="password" errMsg={errors.password?.message} />
                            <button
                                type="button"
                                // onClick={handleSubmit(onNext)}
                                onClick={onNext}
                                className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none mt-2"
                            >Get started</button>
                            <button
                                type="button"
                                onClick={handleGoogleLogin}
                                className="flex items-center justify-center gap-2 w-full py-2 min-h-11 bg-white text-gray-700 font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none border border-gray-300 mt-4"><img src="../images/icons/google-icon.svg" alt="" className="block h-6" /> Sign up with Google</button>

                            <p className="block text-center text-gray-600 dark:text-white text-sm font-normal mt-8">Already have an account? <Link to={pagePaths.auth.login} className="text-brand-700 font-semibold cursor-pointer hover:underline">Login</Link></p>
                        </div>
                    </div>
                </div>

                <div className="w-1/2 hidden md:flex items-center justify-center rounded-[20px] px-8 py-16 [background-image:linear-gradient(45deg,_var(--brand-800)_0%,_var(--brand-400)_100%)]">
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
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<FormValues>();
    const { data: jobCategories = [], isLoading, } = useGetJobCategoriesQuery();
    const [activeCatId, setActiveCatId] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);

    const [search, setSearch] = useState<string>("");

    useEffect(() => {
        if (jobCategories.length && !activeCatId) {
            setActiveCatId(jobCategories[0].id);
        }
    }, [jobCategories, activeCatId]);

    const activeRoles = jobCategories
        ?.find(c => c.id === activeCatId)
        ?.roles
        ?.filter(r => r.name.toLowerCase().includes(search.toLowerCase()))
        ?? [];

    const pickCategory = (id: string) => {
        setActiveCatId(id);

        setValue("role", "", { shouldTouch: true });
        clearErrors("role");

        setValue("category", id, { shouldTouch: true });
        clearErrors("category");
        setSubmitted(false);
    };

    const onLocalNext = async () => {
        const ok = await trigger(["category", "role"]);
        setSubmitted(true);
        if (ok) onNext();
    };

    useEffect(() => {
        if (jobCategories.length && !activeCatId) {
            setActiveCatId(jobCategories[0].id);
            setValue("category", jobCategories[0].id);
        }
    }, [jobCategories, activeCatId, setValue]);

    if (isLoading) {
        return <p className="text-center mt-8">Loading </p>;
    }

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
                            <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1"> 1 </button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">2</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8">What is your role?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2.5 justify-center items-start mt-7">
                    <input type="hidden" {...register("category")} />
                    {jobCategories
                        .filter(jc => jc.name.toLowerCase().includes(search.toLowerCase()))
                        .map(jc => (
                            <button
                                key={jc.id}
                                onClick={() => pickCategory(jc.id)}
                                className={`inline-flex items-center justify-center px-5 py-2 text-gray-600 text-md font-normal border border-[#999] rounded-full min-w-20 cursor-pointer transition duration-400 ${jc.id === activeCatId ? 'text-white bg-brand-600' : 'hover:bg-gray-100'}`}
                            > {jc.name} </button>
                        ))}
                </div>

                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold"> {jobCategories.find(j => j.id === activeCatId)?.name} </h3>    {/* Selected product */}
                <div className="flex flex-wrap items-start mx-[-15px]">

                    {activeRoles.map(r => (
                        <div key={r.id} className="inline-flex px-[15px] py-2 w-1/2 ">
                            <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                                <input
                                    type="radio"
                                    value={r.id}
                                    {...register("role")}
                                    onChange={() => {
                                        setValue("role", r.id, { shouldTouch: true });
                                        clearErrors("role");
                                        setSubmitted(false);
                                    }}
                                    className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                                <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                </span> {r.name}
                            </label>
                        </div>
                    ))}
                    {submitted && errors.role && <p className="text-red-500 col-span-2">{errors.role.message}</p>}
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onLocalNext}
                        type="button"
                        className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                </div>
            </div>
        </div >
    );
};

const Step3 = ({ onNext }: { onNext: () => void }) => {
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<FormValues>();
    const { data: aiTasks = [], isLoading } = useGetAiTasksQuery();
    const [activeTaskId, setActiveTaskId] = useState<string>("");
    const [search, setSearch] = useState("");

    const [submitted, setSubmitted] = useState(false);

    const onLocalNext = async () => {
        const ok = await trigger("task");
        setSubmitted(true);
        if (ok) onNext();
    };

    if (isLoading) {
        return <p className="text-center mt-8">Loading tasks…</p>;
    }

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
                            <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">
                                <img src="/images/icons/tick-icon-white.svg" alt="" className="w-5.5 h-5.5" />
                            </button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" className="text-white text-[24px] font-normal inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-600 relative zindex-1">2</button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-16 h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8">What task or workflow do you want your Ai agent to handle ?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold">Select One</h3>
                <div className="flex flex-wrap items-start mx-[-15px]">
                    {
                        aiTasks
                            .filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
                            .map(t => (
                                <div key={t.id} className="inline-flex px-[15px] py-2 w-1/2 ">
                                    <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                                        <input
                                            {...register("task")}
                                            value={t.id}
                                            onChange={() => {
                                                setActiveTaskId(t.id);
                                                setValue("task", t.id, { shouldTouch: true });
                                                clearErrors("task");
                                                setSubmitted(false);
                                            }}
                                            checked={activeTaskId === t.id}
                                            type="radio"
                                            className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                                        <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                        </span> {t.name}
                                    </label>
                                </div>
                            ))
                    }
                    {submitted && errors.task && (
                        <p className="text-red-500 text-center mt-2">{errors.task.message}</p>
                    )}
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onLocalNext}
                        type="button"
                        className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                </div>
            </div>
        </div>
    );
};

const Step4 = ({ onNext }: { onNext: () => void }) => {
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<FormValues>();
    const { data: industries = [], isLoading } = useGetIndustriesQuery();
    const [activeIndustryId, setActiveIndustryId] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [search, setSearch] = useState("");

    const onLocalNext = async () => {
        const ok = await trigger("industry");
        setSubmitted(true);
        if (ok) onNext();
    };

    if (isLoading) return <p>Loading industries…</p>;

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
                            <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">
                                <img src="/images/icons/tick-icon-white.svg" alt="" className="w-5.5 h-5.5" />
                            </button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-16 h-16 rounded-full  relative zindex-1">
                                <img src="/images/icons/tick-icon-white.svg" alt="" className="w-5.5 h-5.5" />
                            </button>
                        </div>
                        <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-white">
                            <button type="button" className="text-white text-[24px] font-normal inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-600 relative zindex-1">3</button>
                        </div>
                    </div>
                </div>
                <h2 className="text-center text-gray-900 text-[36px] font-semibold mt-8"> What industry do u work in?</h2>
                <div className="flex justify-center mt-8">
                    <div className="block w-113 max-w-full relative">
                        <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                            <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                        </button>
                        <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[#F3F3F3] dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                            value={search} onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>

                <h3 className="text-gray-900 text-[26px] font-semibold">Select One</h3>
                <div className="flex flex-wrap items-start mx-[-15px]">
                    {industries
                        .filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
                        .map((ind) => (
                            <div key={ind.id} className="inline-flex px-[15px] py-2 w-1/2 ">
                                <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                                    <input
                                        {...register("industry")}
                                        value={ind.id}
                                        checked={activeIndustryId === ind.id}
                                        onChange={() => {
                                            setActiveIndustryId(ind.id);
                                            setValue("industry", ind.id, { shouldTouch: true });
                                            clearErrors("industry");
                                            // reset error display until next click
                                            setSubmitted(false);
                                        }}
                                        type="radio"
                                        className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                                    <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                    </span> {ind.name}
                                </label>
                            </div>
                        ))}
                    <div className="inline-flex px-[15px] py-2 w-1/2 ">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 text-md font-normal pl-8">
                            <input type="radio" name="option" className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] rounded-full transition absolute top-0 left-0 peer-checked:border-white peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                            </span> Group Product Manager
                        </label>
                    </div>
                    {submitted && errors.industry && (
                        <p className="text-red-500 text-center mt-2">{errors.industry.message}</p>
                    )}
                </div>


                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                <div className="flex justify-center">
                    <button
                        onClick={onLocalNext}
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

    const [registerUser] = useRegisterMutation()
    // const { refetch: refetchUserProfile } = useGetProfileQuery(undefined, { skip: true })

    const methods = useForm<FormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
            category: "",
            role: '',
            task: '',
            industry: ''
        },
    });
    const { trigger, getValues, handleSubmit } = methods;


    const onNextStep1 = async () => {
        try {
            const ok = await trigger(['fullName', 'email', 'password']);
            if (!ok) return;
            const { fullName, email, password } = getValues();
            await registerUser({ fullName, email, password }).unwrap();
        } catch (error) {   
            console.log(error)
        }
        navigate('/auth/login')
    }


    const onNext = async () => {
        let fields: Array<keyof FormValues> = [];
        if (step === 1) fields = ['fullName', 'email', 'password'];
        if (step === 2) fields = ['role', 'category'];
        if (step === 3) fields = ['task'];
        if (step === 4) fields = ['industry'];
        const valid = await trigger(fields);
        if (valid && step < 4) setStep(step + 1);
    };

    const handlerOnSubmit: SubmitHandler<FormValues> = async (data) => {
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
                <form onSubmit={handleSubmit(onNextStep1)}>
                    {step === 1 && <Step1 onNext={onNextStep1} />}
                    {step === 2 && <Step2 onNext={onNext} />}
                    {step === 3 && <Step3 onNext={onNext} />}
                    {/* {step === 4 && <Step4 onNext={() => handleSubmit(handlerOnSubmit)()} />} */}
                </form>
            </FormProvider>
        </>
    );

};

export default RegisterWizard;
