import { useEffect, useState } from 'react';
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CustomInput, CustomTextArea } from "@/components";
import { useForm } from "react-hook-form";
import { useCreateAiAgentStepOneMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import AiAgentAddImageModal from './components/AiAgentAddImageModal';
import { useGetPresignedS3UrlMutation } from '@/store/api/masterDataApi';

const avatarList = [
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-1/1750796707433-5058.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-2/1750796676645-2301.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-3/1750796627849-1504.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-4/1750796575089-8232.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-5/1750796524643-7483.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-6/1750796470227-3649.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-7/1750796415063-8181.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-8/1750796358648-755.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-9/1750796277525-6356.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-10/1750796121133-3331.jpg",
    "https://proactifi.s3.us-east-1.amazonaws.com/user-photo-11/1750795846535-9204.jpg",
];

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
    const [getUploadUrl] = useGetPresignedS3UrlMutation();
    const [uploading, setUploading] = useState(false);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(avatarList[0]);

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
            let avatarUrl = previewUrl;

            if (selectedFile) {
                setUploading(true);
                try {
                    const fileRegex = /\.[^.]+$/
                    const filename = selectedFile.name.replace(fileRegex, "");
                    const ext = selectedFile.name.split(".").pop()!;

                    const { data: { presignedUrl, publicUrl } } = await getUploadUrl({
                        filename_frontend: filename,
                        extension: ext,
                    }).unwrap();

                    // PUT to S3
                    const uploadRes = await fetch(presignedUrl, {
                        method: "PUT",
                        headers: { "Content-Type": selectedFile.type },
                        body: selectedFile,
                    });
                    if (!uploadRes.ok) throw new Error("Upload failed");

                    avatarUrl = publicUrl;
                } finally {
                    setUploading(false)
                }

            }
            const newAgent = await createStepOne({
                name: data.agentName,
                description: data.agentDescription,
                profilePicUrl: avatarUrl,
            }).unwrap();
            navigate(pagePaths.aiAgent.addPersona(newAgent.id))
        } catch (e) {
            //   toast.error("Unable to save agent. Please try again.");
            console.log(e)
        }
    };

    const [open, setOpen] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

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
                                    {/* <img src="/images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center" /> */}
                                    <img src={previewUrl ?? "/images/dummy/user-2.png"} alt="Avatar preview" className="w-full h-full object-cover object-top object-center" />
                                </div>
                                <span className="absolute -bottom-1 -right-1 bg-gray-200 dark:bg-gray-600 hover:bg-[var(--brand-500)] border border-2 border-white dark:border-gray-400 flex items-center justify-center w-8 h-8 rounded-full cursor-pointer transition duration-300 hover:[&>img]:brightness-0 hover:[&>img]:invert" onClick={() => setOpen(true)}>
                                    <img src="/images/icons/camera-icon.svg" alt="" className="w-4 h-auto filter dark:brightness-0 dark:invert transition duration-300" />
                                </span>
                            </div>


                            <AiAgentAddImageModal
                                open={open}
                                onClose={() => setOpen(false)}
                                onFileSelect={(file: File) => {
                                    setSelectedFile(file);
                                    const url = URL.createObjectURL(file);
                                    setPreviewUrl(url);
                                    setOpen(false);
                                }}
                                avatarList={avatarList}
                                onAvatarSelect={(url: string) => {
                                    setSelectedFile(null);
                                    setPreviewUrl(url);
                                    setOpen(false);
                                }}
                                selectedAvatar={previewUrl}
                            />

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
                                <button disabled={isSubmitting || uploading || isLoading} type="submit" className="inline-flex items-center justify-center py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-90">
                                    {(isSubmitting || uploading || isLoading) && (
                                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    )}
                                    {uploading ? "Uploading…" : isLoading ? "Saving…" : "Next"}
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
