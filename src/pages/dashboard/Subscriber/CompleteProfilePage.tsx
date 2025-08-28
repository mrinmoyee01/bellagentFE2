import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { FormProvider, useForm, useFormContext, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect } from "react";

import TrialPopup from "./AiAgents/components/TrialPopup";
import PaymentSuccessPopup from "./AiAgents/components/PaymentSuccessPopup";

import { useGetProfileMeQuery, useUpdateStepQuestionsMutation } from "@/store/api/authApi";
import { useGetJobCategoriesQuery, useGetAiTasksQuery, useGetIndustriesQuery, useCreateJobCategoryMutation, useCreateJobRoleMutation, /* useGetEntitlementsQuery, */ useStartTrialMutation, } from "@/store/api/masterDataApi";
import { useCheckoutResolveMutation } from "@/store/api/subscriptionApi";
import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SectionLazyLoader from "@/components/SectionLazyLoader";

// import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

// 1) Schema for just the profile fields
const profileSchema = z.object({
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
type ProfileForm = z.infer<typeof profileSchema>;

// 2) Step components for each page
const Step1 = ({ onNext }: { onNext(): void }) => {
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<ProfileForm>();
    const { data: jobCategories = [], isLoading, refetch } = useGetJobCategoriesQuery();

    const [createJobCategory] = useCreateJobCategoryMutation();
    const [createJobRole] = useCreateJobRoleMutation();

    const [activeCatId, setActiveCatId] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [isAddingRole, setIsAddingRole] = useState(false);
    const [search, setSearch] = useState<string>("");

    useEffect(() => {
        if (jobCategories.length && !activeCatId) {
            setActiveCatId(jobCategories[0].id);
        }
    }, [jobCategories, activeCatId]);

    const normalizedSearch = search.trim().toLowerCase();

    // 2a) Roles for the active tab (normal mode)
    const rolesForActiveCat = jobCategories
        ?.find(c => c.id === activeCatId)
        ?.roles || []

    const matchingRoles = normalizedSearch ? jobCategories.reduce((all, cat) => {
        const matched = cat?.roles
            ?.filter(r => r.name.toLowerCase().includes(normalizedSearch))
            .map(r => ({
                ...r,
                parentCategory: cat,
            }));
        return all.concat(matched);
    }, [] as any[]) : []

    const handleAddRole = async () => {
        if (isAddingRole) return;
        setIsAddingRole(true);
        const roleName = search.trim();
        // find or create "Other" category
        let otherCat = jobCategories.find(c => ["other", "others"].includes(c.name.trim().toLowerCase()));
        if (!otherCat) {
            const newCat = await createJobCategory({ name: "Other" }).unwrap();
            otherCat = newCat;
        }
        // create the new role under that category
        const newRole = await createJobRole({
            name: roleName,
            description: 'sample description',
            isActive: true,
            categoryId: otherCat.id
        }).unwrap();

        await refetch();

        // select it, clear search, switch back to tabs
        setValue("category", otherCat.id, { shouldTouch: true });
        setValue("role", newRole.id, { shouldTouch: true });
        clearErrors(["category", "role"]);
        setActiveCatId(otherCat.id);
        setSearch("");
        setSubmitted(false);
        setIsAddingRole(false);
    };



    const selectRoleFromSearch = (roleId: string, categoryId: string) => {
        // set both fields in form
        setValue("category", categoryId, { shouldTouch: true });
        setValue("role", roleId, { shouldTouch: true });
        clearErrors(["category", "role"]);

        // switch back to tab view
        setActiveCatId(categoryId);
        setSearch("");
        setSubmitted(false);
    };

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
        return <SectionLazyLoader/>;
    }

    return (
        <div>
            <div className="flex justify-end sticky top-0 right-0 p-4 pb-0">
                <ThemeSwitcher2/>
            </div>
            <div className="min-h-screen p-4">
                <div className="block max-w-[996px] mx-auto">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img
                            src="/images/bellagent-logo.svg"
                            alt="light"
                            className="max-w-[140px] block dark:hidden"
                        />
                        <img
                            src="/images/bellagent-white-logo.svg"
                            alt="dark"
                            className="max-w-[140px] hidden dark:block"
                        />
                        </a>
                    </div>
                    <div className="flex justify-center mt-16">
                        <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-6 md:before:top-8 before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)] dark:before:bg-gray-400">
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-12 h-12 md:w-16 md:h-16 rounded-full  relative zindex-1"> 1 </button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-12 h-12 md:w-16 md:h-16 rounded-full active:bg-brand-600 relative zindex-1">2</button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-12 h-12 md:w-16 md:h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                            </div>
                        </div>
                    </div>
                    <h2 className="text-center text-gray-900 dark:text-white text-[30px] sm:text-[32px] md:text-[36px] font-semibold mt-8">What is your role?</h2>
                    <div className="flex justify-center mt-8">
                        <div className="block w-113 max-w-full relative">
                            <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    {!normalizedSearch && <div className="flex flex-wrap gap-x-4 gap-y-2.5 justify-center items-start mt-7">
                        <input type="hidden" {...register("category")} />
                        {jobCategories
                            .filter(jc => jc.name.toLowerCase().includes(search.trim().toLowerCase()))
                            .map(jc => (
                                <button
                                    key={jc.id}
                                    onClick={() => pickCategory(jc.id)}
                                    className={`inline-flex items-center justify-center px-5 py-2 text-gray-600 dark:text-gray-200 text-md font-normal border border-[#999] dark:border-gray-300 rounded-full min-w-20 cursor-pointer transition duration-400 ${jc.id === activeCatId ? 'text-white bg-brand-600' : 'hover:bg-gray-100 hover:dark:bg-gray-700'}`}
                                > {jc.name} </button>
                            ))}
                    </div>}

                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-8"></div>

                    {!normalizedSearch && <h3 className="text-gray-900 dark:text-white text-[24px] sm:text-[26px] mb-4 font-semibold"> {jobCategories.find(j => j.id === activeCatId)?.name} </h3>}
                    <div className="flex flex-wrap items-start sm:mx-[-15px] justify-center">
                        {normalizedSearch && matchingRoles.length === 0 && (
                            <div className="text-center mt-4">
                                <p className="text-gray-600">No matching roles found.</p>
                                <button
                                    type="button"
                                    onClick={handleAddRole}
                                    disabled={isAddingRole}
                                    className="mt-2 px-4 py-2 bg-brand-600 text-white rounded-md"
                                >
                                    {isAddingRole ? "Adding…" : `Add "${search}" as a new role`}
                                </button>
                            </div>
                        )}

                        {(normalizedSearch ? matchingRoles : rolesForActiveCat).map(r => (
                            <div key={r.id} className="inline-flex sm:px-[15px] py-2 w-full sm:w-1/2 ">
                                <label className="relative inline-flex items-center cursor-pointer text-gray-600 dark:text-gray-200 text-md font-normal pl-8">
                                    <input
                                        type="radio"
                                        value={r.id}
                                        {...register("role")}
                                        onChange={() => {
                                            if (normalizedSearch) {
                                                selectRoleFromSearch(r.id, r.parentCategory.id);
                                            } else {
                                                // normal tab pick
                                                setValue("role", r.id, { shouldTouch: true });
                                                clearErrors("role");
                                                setSubmitted(false);
                                            }
                                        }}
                                        className="peer absolute top-0 left-0 w-4 h-4 opacity-0 appearance-none" />
                                    <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] dark:border-gray-500 rounded-full transition absolute top-0 left-0 peer-checked:border-[var(--background)] peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                    </span> {r.name}
                                </label>
                            </div>
                        ))}
                        {submitted && errors.role && <p className="text-red-500 col-span-2">{errors.role.message}</p>}
                    </div>


                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-8"></div>
                    {!(normalizedSearch && matchingRoles.length === 0) && <div className="flex justify-center">
                        <button
                            onClick={onLocalNext}
                            type="button"
                            className="w-90 max-w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Next</button>
                    </div>}
                </div>
            </div >
        </div>

    );
};

const Step2 = ({ onNext }: { onNext(): void }) => {
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<ProfileForm>();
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
        return <SectionLazyLoader/>;
    }

    return (
        <div>
            <div className="flex justify-end sticky top-0 right-0 p-4 pb-0">
                <ThemeSwitcher2/>
            </div>
            <div className="min-h-screen p-4">
                <div className="block max-w-[996px] mx-auto">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                        </a>
                    </div>
                    <div className="flex justify-center mt-16">
                        <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-6 md:before:top-8 before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)] dark:before:bg-gray-400">
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-12 h-12 md:w-16 md:h-16 rounded-full  relative zindex-1">
                                    <img src="/images/icons/tick-icon-white.svg" alt="" className="w-7.5 h-auto" />
                                </button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" className="text-white text-[24px] font-normal inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-brand-600 relative zindex-1">2</button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" className="text-[#535862] text-[24px] font-normal inline-flex items-center justify-center bg-[#D9D9D9] w-12 h-12 md:w-16 md:h-16 rounded-full active:bg-brand-600 relative zindex-1">3</button>
                            </div>
                        </div>
                    </div>
                    <h2 className="text-center text-gray-900 dark:text-white text-[30px] sm:text-[32px] md:text-[36px] font-semibold mt-8">What task or workflow do you want your Ai agent to handle ?</h2>
                    <div className="flex justify-center mt-8">
                        <div className="block w-113 max-w-full relative">
                            <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>


                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-8"></div>

                    <h3 className="text-gray-900 dark:text-white text-[24px] sm:text-[26px] mb-4 font-semibold">Select One</h3>
                    <div className="flex flex-wrap items-start sm:mx-[-15px]">
                        {
                            aiTasks
                                .filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase()))
                                .map(t => (
                                    <div key={t.id} className="inline-flex sm:px-[15px] py-2 w-full sm:w-1/2">
                                        <label className="relative inline-flex items-center cursor-pointer text-gray-600 dark:text-gray-200 text-md font-normal pl-8">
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
                                            <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] dark:border-gray-500 rounded-full transition absolute top-0 left-0 peer-checked:border-[var(--background)] peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                            </span> {t.name}
                                        </label>
                                    </div>
                                ))
                        }
                        
                        {/* Show message when no results found */}
                        {aiTasks.filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase())).length === 0 && search.trim() && (
                            <div className="w-full text-center py-4">
                                <p className="text-gray-600 dark:text-gray-400">No tasks found matching &ldquo;{search}&rdquo;</p>
                            </div>
                        )}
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
        </div>
    );
};

const Step3 = ({ onNext }: { onNext(): void }) => {
    const { register, setValue, formState: { errors }, trigger, clearErrors } = useFormContext<ProfileForm>();
    const { data: industries = [], isLoading } = useGetIndustriesQuery();
    const [activeIndustryId, setActiveIndustryId] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [search, setSearch] = useState("");

    const onLocalNext = async () => {
        const ok = await trigger("industry");
        setSubmitted(true);
        <SectionLazyLoader/>
        if (ok) onNext();
    };

    if (isLoading) return <SectionLazyLoader/>;

    return (
        <div>
            <div className="flex justify-end sticky top-0 right-0 p-4 pb-0">
                <ThemeSwitcher2/>
            </div>
            <div className="min-h-screen p-4">
                <div className="block max-w-[996px] mx-auto">
                    <div className="text-center">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.png" alt="" className="max-w-[140px]" />
                        </a>
                    </div>
                    <div className="flex justify-center mt-16">
                        <div className="flex items-center justify-between w-128 max-w-full relative before:content-[''] before:absolute before:left-0 before:top-6 md:before:top-8 before:w-full before:h-[1px] before:bg-[rgba(0,0,0,0.22)] dark:before:bg-gray-400">
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-12 h-12 md:w-16 md:h-16 rounded-full  relative zindex-1">
                                    <img src="/images/icons/tick-icon-white.svg" alt="" className="w-7.5 h-auto" />
                                </button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" data-state="active" className="text-white text-[24px] font-normal inline-flex items-center justify-center bg-brand-600 w-12 h-12 md:w-16 md:h-16 rounded-full  relative zindex-1">
                                    <img src="/images/icons/tick-icon-white.svg" alt="" className="w-7.5 h-auto" />
                                </button>
                            </div>
                            <div className="inline-flex relative before:content-[''] before:absolute before:left-[-20px] before:top-6 md:before:top-8 before:w-[calc(100%+40px)] before:h-[2px] before:bg-[var(--background)]">
                                <button type="button" className="text-white text-[24px] font-normal inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-brand-600 relative zindex-1">3</button>
                            </div>
                        </div>
                    </div>
                    <h2 className="text-center text-gray-900 dark:text-white text-[30px] sm:text-[32px] md:text-[36px] font-semibold mt-8"> What industry do you work in?</h2>
                    <div className="flex justify-center mt-8">
                        <div className="block w-113 max-w-full relative">
                            <button type="button" className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11" placeholder="Search"
                                value={search} onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-8"></div>

                    <h3 className="text-gray-900 dark:text-white text-[24px] sm:text-[26px] mb-4 font-semibold">Select One</h3>
                    <div className="flex flex-wrap items-start sm:mx-[-15px]">
                        {industries
                            .filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase()))
                            .map((ind) => (
                                <div key={ind.id} className="inline-flex sm:px-[15px] py-2 w-full sm:w-1/2">
                                    <label className="relative inline-flex items-center cursor-pointer text-gray-600 dark:text-gray-200 text-md font-normal pl-8">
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
                                        <span className="flex items-center justify-center w-6 h-6 flex-shrink-0 border-4 border-[#D9D9D9] dark:border-gray-500 rounded-full transition absolute top-0 left-0 peer-checked:border-[var(--background)] peer-checked:bg-[#602CFB] peer-checked:border-4 peer-checked:ring peer-checked:ring-[#602CFB]">
                                        </span> {ind.name}
                                    </label>
                                </div>
                            ))}
                        
                        {/* Show message when no results found */}
                        {industries.filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase())).length === 0 && search.trim() && (
                            <div className="w-full text-center py-4">
                                <p className="text-gray-600 dark:text-gray-400">No industries found matching &ldquo;{search}&rdquo;</p>
                            </div>
                        )}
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
        </div>
    );
};


// 3) The overall wizard
export default function CompleteProfileWizard() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [showPaymentSuccessPopup, setShowPaymentSuccessPopup] = useState(false);

    // check plan active or not
    // const { data: entitlementsResponse } = useGetEntitlementsQuery();
    const [showTrialPopup, setShowTrialPopup] = useState(false);
    const [startTrial] = useStartTrialMutation();
    const [checkoutResolve] = useCheckoutResolveMutation();

      // page load entitlement check
        // useEffect(() => {
        //     if (entitlementsResponse?.planCode === 'none') {
        //         setShowTrialPopup(true); // entitlement fail then show trial popup
        //     }
        // }, [entitlementsResponse]);

        const handleStartTrial = async () => {
            try {
                const payload = {
                // successUrl: `${window.location.origin}/complete-profile?type=success`,
                // cancelUrl: `${window.location.origin}/complete-profile?type=cancel`,
                successUrl: 'https://app-staging.bellagent.ai/dashboard?type=trialSuccess',
                cancelUrl: `https://app-staging.bellagent.ai/dashboard?type=trialCancel`,
                };
                const response = await startTrial(payload).unwrap();
                setShowTrialPopup(false);
                if (response?.url) {
                window.location.href = response.url; // response URL redirect
                }
            } catch (err) {
                console.error("Trial start failed", err);
            }
            };

        useEffect(() => {
            const params = new URLSearchParams(location.search);
            const type = params.get("type");

            if (type === "success") {
                setShowPaymentSuccessPopup(true);
                setShowTrialPopup(false); // hide trial popup if success
            } else if (type === "cancel") {
                setShowTrialPopup(true);
                setShowPaymentSuccessPopup(false);
            }
        }, [location.search]);

    // Handle checkout resolve logic when on complete-profile page
    useEffect(() => {
        const handleCheckoutResolve = async () => {
            try {
                const intentId = searchParams.get('intentId');
                
                // Call checkout resolve API
                const payload = intentId ? { intentId } : {};
                console.log('Calling checkout resolve with payload:', payload);
                
                const response = await checkoutResolve(payload).unwrap();
                console.log('Checkout resolve response:', response);
                
                // Redirect to the Stripe checkout URL
                if (response.stripeCheckoutSessionUrl) {
                    window.location.href = response.stripeCheckoutSessionUrl;
                }
            } catch (error) {
                console.error('Checkout resolve failed:', error);
            }
        };

        // Only call checkout resolve if we're on complete-profile page and not handling success/cancel
        const type = searchParams.get('type');
        if (!type && window.location.pathname === '/complete-profile') {
            handleCheckoutResolve();
        }
    }, [searchParams, checkoutResolve]);


    
    const { data: profileResponse, isLoading, refetch } = useGetProfileMeQuery();
    const [updateStepQuestions] = useUpdateStepQuestionsMutation();
    const methods = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            category: "",
            role: "",
            task: "",
            industry: "",
        },
    });

    const [step, setStep] = useState(1);
    const { handleSubmit, trigger } = methods;

    // Check if profile is already complete - if so, redirect to dashboard
    useEffect(() => {
        console.log('CompleteProfilePage - Profile check:', {
            isLoading,
            profileResponse,
            pathname: window.location.pathname
        });
        
        if (!isLoading && profileResponse) {
            // If profile API returned success with complete data, redirect to dashboard
            if (profileResponse.success === true && profileResponse.data) {
                const profile: any = profileResponse.data;
                const isProfileComplete = profile.aiTask && profile.industry && profile.jobCategory && profile.jobRole;
                
                if (isProfileComplete) {
                    console.log('CompleteProfilePage - Profile is complete, redirecting to dashboard');
                    // Preserve intentId and other parameters when redirecting
                    const currentParams = searchParams.toString();
                    const dashboardUrl = currentParams 
                        ? `${pagePaths.dashboard.subscriber}?${currentParams}`
                        : pagePaths.dashboard.subscriber;
                    navigate(dashboardUrl, { replace: true });
                    return;
                }
                console.log('CompleteProfilePage - Profile incomplete, staying on page');
            }
            
            // If profile not found, stay on page to complete it
            if (profileResponse.success === false) {
                console.log('CompleteProfilePage - Profile not found, staying on page to complete');
            }
        }
    }, [profileResponse, isLoading, navigate]);

    const next = async (fields: Array<keyof ProfileForm>) => {
        const ok = await trigger(fields);
        if (ok) setStep(s => s + 1);
    };

    const onSubmit: SubmitHandler<ProfileForm> = async (data) => {
        try {
            await updateStepQuestions({
                aiTask: data.task, industry: data.industry, jobCategory: data.category, jobRole: data.role
            }).unwrap();
            await refetch();
            // Preserve intentId and other parameters when redirecting after profile completion
            const currentParams = searchParams.toString();
            const dashboardUrl = currentParams 
                ? `${pagePaths.dashboard.subscriber}?${currentParams}`
                : pagePaths.dashboard.subscriber;
            navigate(dashboardUrl, { replace: true });
        } catch (error) {
            console.error('Failed to update profile:', error);
        }
    };

    if (isLoading) return <p>Loading…</p>;

    return (
        <FormProvider {...methods}>
              {showTrialPopup && (
                <TrialPopup
                    onStart={handleStartTrial}
                    // onClose={() => setShowTrialPopup(false)}
                />
                )}

                {showPaymentSuccessPopup && (
                    <PaymentSuccessPopup 
                        onClose={() => setShowPaymentSuccessPopup(false)}
                    />
                )}

            <form onSubmit={handleSubmit(onSubmit)}>
                {step === 1 && <Step1 onNext={() => next(['category', 'role'])} />}
                {step === 2 && <Step2 onNext={() => next(['task'])} />}
                {step === 3 && <Step3 onNext={handleSubmit(onSubmit)} />}
            </form>
        </FormProvider>
    );
}
