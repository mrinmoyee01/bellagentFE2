import { useState } from 'react';
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CustomInput, CustomTextArea } from "@/components";
import { useForm } from "react-hook-form";
import { useCreateAiAgentStepOneMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";

const initSchema = z.object({
    agentName: z
        .string()
        .min(3, "Agent name must be at least 3 characters")
        .max(50, "Agent name can be at most 50 characters")
        .regex(/^[A-Za-z0-9\- ]+$/, "Only letters, numbers, spaces and dashes allowed"),
    agentDescription: z
        .string()
        .min(10, "Description must be at least 10 characters")
        .max(250, "Description can be at most 250 characters"),
});
type InitFormValues = z.infer<typeof initSchema>;

const AddAiAgentInitializationPage = () => {
    const navigate = useNavigate();
    const [createStepOne, { isLoading }] = useCreateAiAgentStepOneMutation();
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm<InitFormValues>({
        resolver: zodResolver(initSchema),
        mode: "onSubmit",
        reValidateMode: "onChange",
        defaultValues: {
            agentName: "",
            agentDescription: "",
        },
    });

    const handleOnSubmit = async (data: InitFormValues) => {
        try {
            const newAgent = await createStepOne({
                name: data.agentName,
                description: data.agentDescription,
            }).unwrap();
            navigate(pagePaths.aiAgent.addPersona(newAgent.id))
        } catch (e) {
            //   toast.error("Unable to save agent. Please try again.");
            console.log(e)
        }
    };

    const [open, imageChooseModalOpen] = useState(false);

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <SubscriberLeftPanel />

                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 pt-4 pb-8">
                    <div className="flex justify-end sticky top-0 mb-4">
                        <ThemeSwitcher2 />
                    </div>
                    {/* 2ND */}
                    <div className="flex items-center border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                        <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>
                    </div>
                    <form onSubmit={handleSubmit(handleOnSubmit)}>
                        <div className="mt-6">
                            <div className="block d-block w-21 h-21 relative mb-8">
                                <div className="block w-full h-full rounded-full border border-1 border-gray-200 dark:border-gray-800 overflow-hidden">
                                    <img src="/images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center" />
                                </div>
                                <span className="absolute -bottom-1 -right-1 bg-gray-200 dark:bg-gray-600 hover:bg-[var(--brand-500)] border border-2 border-white dark:border-gray-400 flex items-center justify-center w-8 h-8 rounded-full cursor-pointer transition duration-300 hover:[&>img]:brightness-0 hover:[&>img]:invert" onClick={() => imageChooseModalOpen(true)}>
                                    <img src="/images/icons/camera-icon.svg" alt="" className="w-4 h-auto filter dark:brightness-0 dark:invert transition duration-300"/>
                                </span>
                            </div>


                            <Dialog
                                open={open}
                                onClose={() => imageChooseModalOpen(false)}
                                PaperProps={{ sx: { width: '100%', maxWidth: 944, borderRadius: 2 } }}
                            >
                                <DialogTitle className="text-lg font-semibold">
                                    Select Avatar
                                    <span className="absolute top-4 right-4 cursor-pointer" onClick={() => imageChooseModalOpen(false)}>
                                        <img src="/images/icons/cross-icon.svg" alt="" className="w-5 h-auto dark:filter dark:brightness-0 dark:invert"/>
                                    </span>
                                </DialogTitle>
                                <DialogContent>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1 sm:gap-4">
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-1.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-2.jpg" alt="" className="w-full aspect-square"/>

                                                {/* SELECTED */}
                                                <span className="absolute top-0 left-0 w-full h-full z-1 flex justify-center items-center">
                                                    <span className="absolute top-0 left-0 w-full h-full z-1 bg-brand-500 opacity-60"></span>
                                                    <span className="flex items-center justify-center w-8 h-8 bg-white rounded-full relative z-2">
                                                        <img src="/images/icons/tick-color-icon.svg" alt="" className="w-7 h-auto "/>
                                                    </span>
                                                </span>

                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-3.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-4.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-5.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-6.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-7.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-8.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-9.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-10.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                                                <img src="/images/user-photo-11.jpg" alt="" className="w-full aspect-square"/>
                                            </div>
                                        </div>
                                        <div className="block">
                                            <label htmlFor="" className="block rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 aspect-square relative w-full transition duration-300">
                                                <input type="file" className="opacity-0 absolute top-0 left-0"/>
                                                <span className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                                                    <img src="/images/icons/border-plus-icon.svg" alt="" className="w-6 sm:w-8.5 h-auto"/>
                                                </span>
                                            </label>
                                        </div>
                                    </div>     
                                    <div className="flex justify-center mt-8">
                                        <button
                                        type="submit"
                                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Submit</button>
                                    </div>                       
                                </DialogContent>
                            </Dialog>




                            <div className="mb-4 max-w-1/3">
                                <CustomInput
                                    label="Agent Name"
                                    {...register("agentName")}
                                    errMsg={errors.agentName?.message}
                                />
                            </div>
                            <div className="mb-4">
                                <CustomTextArea
                                    label="Agent Description"
                                    {...register("agentDescription")}
                                    placeholder="Briefly describe what this agent will do..."
                                    className="w-full h-32 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    errMsg={errors.agentDescription?.message}
                                />
                            </div>
                            <div className="flex items-center justify-center">
                                <button disabled={isSubmitting} type="submit" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-90">
                                    {isLoading ? "Saving…" : "Next"}
                                </button>
                            </div>
                        </div>
                    </form>

                </div>

            </div>
        </>
    );
};

export default AddAiAgentInitializationPage;
