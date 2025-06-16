import { useNavigate } from "react-router-dom";
import { FormProvider, useForm, useFormContext, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useGetMeQuery, useUpdateStepQuestionsQuery } from "@/store/api/authApi";
import { useGetJobCategoriesQuery, useGetAiTasksQuery, useGetIndustriesQuery } from "@/store/api/masterDataApi";
import { useState, useEffect } from "react";
import { pagePaths } from "@/configs/pagePaths";

// 1) Schema for just the profile fields
const profileSchema = z.object({
    category: z.string().min(1, "Please pick a category"),
    role: z.string().min(1, "Please select a role"),
    task: z.string().min(1, "Please select a task"),
    industry: z.string().min(1, "Please select an industry"),
});
type ProfileForm = z.infer<typeof profileSchema>;

// 2) Step components for each page
const Step1 = ({ onNext }: { onNext(): void }) => {
    const { register, formState: { errors } } = useFormContext<ProfileForm>();
    const { data: jobCategories = [] } = useGetJobCategoriesQuery();
    const [active, setActive] = useState(jobCategories[0]?.id);
    const { setValue } = useFormContext<ProfileForm>();

    useEffect(() => {
        if (jobCategories.length && !active) {
            setActive(jobCategories[0].id);
            setValue("category", jobCategories[0].id, { shouldTouch: true });
        }
    }, [jobCategories]);

    return (
        <div className="p-8">
            <h2 className="mb-4 text-2xl font-semibold">What is your role?</h2>
            <input type="hidden" {...register("category")} />
            <div className="flex flex-wrap gap-2 mb-6">
                {jobCategories.map(c => (
                    <button
                        key={c.id}
                        onClick={() => {
                            setActive(c.id);
                            setValue("category", c.id, { shouldTouch: true });
                        }}
                        className={`px-4 py-2 rounded-full border
              ${active === c.id ? "bg-brand-600 text-white" : "border-gray-300"}`}>
                        {c.name}
                    </button>
                ))}
            </div>
            {errors.category && <p className="text-red-500 mb-4">{errors.category.message}</p>}
            <div className="flex flex-wrap gap-2 mb-6">
                {jobCategories.find(c => c.id === active)?.roles.map(r => (
                    <label key={r.id} className="inline-flex items-center gap-2">
                        <input
                            {...register("role")}
                            type="radio"
                            value={r.id}
                        />
                        {r.name}
                    </label>
                ))}
            </div>
            {errors.role && <p className="text-red-500 mb-4">{errors.role.message}</p>}

            <button
                onClick={onNext}
                className="mt-4 px-6 py-2 bg-brand-600 text-white rounded"
            >Next</button>
        </div>
    );
};

const Step2 = ({ onNext }: { onNext(): void }) => {
    const { register, formState: { errors } } = useFormContext<ProfileForm>();
    const { data: aiTasks = [] } = useGetAiTasksQuery();
    return (
        <div className="p-8">
            <h2 className="mb-4 text-2xl font-semibold">What task should your AI agent handle?</h2>
            <div className="flex flex-wrap gap-4 mb-6">
                {aiTasks.map(t => (
                    <label key={t.id} className="inline-flex items-center gap-2">
                        <input {...register("task")} type="radio" value={t.id} />
                        {t.name}
                    </label>
                ))}
            </div>
            {errors.task && <p className="text-red-500 mb-4">{errors.task.message}</p>}
            <button onClick={onNext} className="px-6 py-2 bg-brand-600 text-white rounded">Next</button>
        </div>
    );
};

const Step3 = ({ onNext }: { onNext(): void }) => {
    const { register, formState: { errors } } = useFormContext<ProfileForm>();
    const { data: industries = [] } = useGetIndustriesQuery();
    return (
        <div className="p-8">
            <h2 className="mb-4 text-2xl font-semibold">What industry do you work in?</h2>
            <div className="flex flex-wrap gap-4 mb-6">
                {industries.map(i => (
                    <label key={i.id} className="inline-flex items-center gap-2">
                        <input {...register("industry")} type="radio" value={i.id} />
                        {i.name}
                    </label>
                ))}
            </div>
            {errors.industry && <p className="text-red-500 mb-4">{errors.industry.message}</p>}
            <button onClick={onNext} className="px-6 py-2 bg-brand-600 text-white rounded">Finish</button>
        </div>
    );
};


// 3) The overall wizard
export default function CompleteProfileWizard() {
    const navigate = useNavigate();
    const { data: profile, isSuccess } = useGetMeQuery();
    const {data: updatedProfile, } = useUpdateStepQuestionsQuery();
    const methods = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            // category: profile?.jobRole?.category ?? "",
            // role: profile?.jobRole?.roleId ?? "",
            // task: profile?.aiTask?.id ?? "",
            // industry: profile?.industry?.id ?? "",
        },
    });

    const [step, setStep] = useState(1);
    const { handleSubmit, trigger } = methods;

    const next = async (fields: Array<keyof ProfileForm>) => {
        const ok = await trigger(fields);
        if (ok) setStep(s => s + 1);
    };

    const onSubmit: SubmitHandler<ProfileForm> = async (data) => {
        await updateProfile(data).unwrap();
        navigate(pagePaths.dashboard.subscriber, { replace: true });
    };

    if (!isSuccess) return <p>Loading…</p>;

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
                {step === 1 && <Step1 onNext={() => next(['category', 'role'])} />}
                {step === 2 && <Step2 onNext={() => next(['task'])} />}
                {step === 3 && <Step3 onNext={() => next(['industry'])} />}
                {step === 4 /* never happens */ && null}
            </form>
        </FormProvider>
    );
}
