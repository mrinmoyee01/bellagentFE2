import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { CustomTextArea } from "@/components";
import { useUpdateAiAgentPersonaMutation, useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import BackButton from "@/components/ui/BackButton";

const personaSchema = z.object({
    personaDescription: z
        .string()
        .trim() // 🔑 removes leading/trailing spaces before validating
        .min(10, "Description must be at least 10 characters")
        .max(500, "Description can be at most 500 characters"),
});
type PersonaFormValues = z.infer<typeof personaSchema>;

const AddAiAgentPersonaPage = () => {
    const { id } = useParams<{ id: string }>();
    const agentId = new URLSearchParams(location.search).get("agentId")!;

    const Id = agentId ? agentId : id;

    const { data: agentInfo, isLoading: isLoadingDetails } = useGetAiAgentQuery(Id!, {
        skip: !Id, // skip query if id is undefined
    });

    const navigate = useNavigate();
    const [updatePersona, { isLoading }] = useUpdateAiAgentPersonaMutation();
    const [updateAiAgentDetail, { isLoading: updatingDetail }] = useUpdateAiAgentMutation();

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isValid },
    } = useForm<PersonaFormValues>({
        resolver: zodResolver(personaSchema),
        // mode: "onSubmit",
        mode: "onChange",
        reValidateMode: "onChange",
        defaultValues: {
            personaDescription: "",
        },
    });

    useEffect(() => {
        if (agentId && agentInfo) {
            reset({ personaDescription: agentInfo.persona || "" });
        }
    }, [agentId, agentInfo, reset]);

    const onSubmit = async (data: PersonaFormValues) => {
        try {
            if (agentId) {
                // PATCH - updating existing agent
                await updateAiAgentDetail({
                    id: agentId,
                    changes: { persona: data.personaDescription },
                }).unwrap();
            } else {
                // POST - creating new persona
                await updatePersona({
                    id: id!,
                    changes: { persona: data.personaDescription, agentId: id! },
                }).unwrap();
            }

            reset();

            const templateName = agentInfo?.template?.name || ''
            const templateId = agentInfo?.template?.id || ''

            if (templateName === 'Inbound Lead Qualifier') {
                if (agentId) navigate(pagePaths.aiAgent.editWorkflow1(Id!, templateId))
                else navigate(pagePaths.aiAgent.addWorkflow1(Id!, templateId))
            }

            else if (templateName === 'LinkedIn Lead Researcher') {
                if (agentId) navigate(pagePaths.aiAgent.editWorkflow3(Id!, templateId))
                else navigate(pagePaths.aiAgent.addWorkflow3(Id!, templateId))
            }

            else if (templateName === 'Intercom Auto-Responder for AI-Driven Customer Support') {
                if (agentId) navigate(pagePaths.aiAgent.editWorkflow5(Id!, templateId))
                else navigate(pagePaths.aiAgent.addWorkflow5(Id!, templateId))
            }

            // navigate(pagePaths.aiAgent.addTemplate(id!));
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoadingDetails) return <div className="min-h-[400px] flex items-center justify-center">
        <SectionLazyLoader />
    </div>

    const personaValue = watch("personaDescription")?.trim() || "";

    const getCounterColor = (length: number, max: number) => {
        if (length >= max) return "text-red-600";   // exceeded
        if (length >= max * 0.9) return "text-yellow-600"; // warning
        return "text-gray-500";                     // normal
    };


    return (
        <>
            <div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
                <div className="relative pl-9.5">
                    <BackButton />
                    <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
                </div>
                {/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
            </div>
            <div className="flex flex-wrap items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-2 md:gap-3 lg:gap-4">
                {
                    !agentId && (
                        <>
                            <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Select Your Agent</button>
                            <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                        </>
                    )
                }

                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
                <div className="mb-4">
                    <CustomTextArea
                        label="Persona Description"
                        {...register("personaDescription")}
                        placeholder="How the agent should behave (e.g., professional, witty…) and what tasks it should perform"
                        errMsg={errors?.personaDescription?.message}
                        className="w-full h-103 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    <div
                        className={`text-sm mt-1 text-right ${getCounterColor(personaValue.length, 500)}`}
                    >
                        {personaValue.length}/500
                    </div>
                </div>
                <div className="flex items-center justify-center">
                    <button
                        type="submit"
                        disabled={(agentId ? updatingDetail : isLoading) || !isValid}
                        className={`inline-flex items-center justify-center py-2 px-3 min-h-11 font-semibold rounded-[8px] transition min-w-90
                        ${(agentId ? updatingDetail : isLoading) || !isValid
                                ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                                : "bg-brand-600 hover:bg-[var(--brand-500)] text-white cursor-pointer"
                            }`}>
                        {(agentId ? updatingDetail : isLoading) && (
                            <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {(agentId ? updatingDetail : isLoading) ? "Saving…" : "Next"}
                    </button>
                </div>
            </form>
        </>
    );
};

export default AddAiAgentPersonaPage