import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import AiAgentAddImageModal from "./components/AiAgentAddImageModal";

import { CustomInput } from "@/components";
import {
	useCreateAiAgentStepOneMutation,
	useGetAiAgentQuery,
	useUpdateAiAgentMutation,
	useUpdateAiAgentTemplateMutation,
} from "@/store/api/aiAgentApi";
import { useGetTemplateQuery } from "@/store/api/templateApi";
import { pagePaths } from "@/configs/pagePaths";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import BackButton from "@/components/ui/BackButton";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

const avatarList = [
	"https://proactifi.s3.us-east-1.amazonaws.com/chinese_man/1753871493942-2534.jpg",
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

// ASCII-only variant (matches your current business rule)
export const sanitizeAgentName = (value: string) => {
	let s = (value ?? "").normalize("NFC");
	// strip zero-width + BOM
	s = s.replace(/[\u200B-\u200D\uFEFF]/g, "");
	// strip control chars (C0/C1)
	s = s.replace(/[\u0000-\u001F\u007F-\u009F]/g, "");
	// remove characters not in allow-list (letters, digits, space, hyphen)
	s = s.replace(/[^A-Za-z0-9\- ]+/g, "");
	// collapse spaces and dashes
	s = s.replace(/\s+/g, " ").replace(/\-+/g, "-");
	// trim spaces and dashes at edges
	s = s.trim().replace(/^-+|-+$/g, "");
	return s;
};

const agentNameSanitized = z.string().transform(sanitizeAgentName);

const agentNameSchema = agentNameSanitized.pipe(
	z
		.string()
		.min(3, "Agent name must be at least 3 characters")
		.max(50, "Agent name can not be more than 50 characters")
		.regex(/^[A-Za-z0-9\- ]+$/, "Only letters, numbers, spaces and dashes allowed")
		// Disallow all-dash or all-space
		.refine((v) => /[A-Za-z0-9]/.test(v), "Name must contain at least one letter or number")
);

export const initSchema = z
	.object({
		agentName: agentNameSchema,
	})
	.strict();

export type InitFormValues = z.infer<typeof initSchema>;

// If you want to allow international names (Unicode letters/digits):
// s = s.replace(/[^\p{L}\p{N}\- ]+/gu, "");

const AddAiAgentInitializationPage = () => {
	const templateId = new URLSearchParams(location.search).get("templateId") ?? "";
	const { id } = useParams<{ id: string }>();

	const { canCreate } = useAgentCreationAllowance();

	const [updateAiAgentTemplate, { isLoading: updatingTemplate }] = useUpdateAiAgentTemplateMutation();
	const [updateAiAgentDetail, { isLoading: updatingDetail }] = useUpdateAiAgentMutation();

	const { data: aiAgentDetail } = useGetAiAgentQuery(id!, { skip: !id });
	const { data: templateData } = useGetTemplateQuery(templateId, { skip: !templateId });

	const navigate = useNavigate();
	const [createStepOne, { isLoading }] = useCreateAiAgentStepOneMutation();
	const [getUploadUrl] = useGetPresignedS3UrlMutation();

	// Helper function to navigate to appropriate workflow based on template
	const navigateToWorkflow = (agentId: string, templateName: string, templateId: string, isEdit = false) => {
		if (templateName === "LeadLens") {
			navigate(
				isEdit
					? pagePaths.aiAgent.editWorkflow1(agentId, templateId)
					: pagePaths.aiAgent.addWorkflow1(agentId, templateId)
			);
		} else if (templateName === "ProfilePilot") {
			navigate(
				isEdit
					? pagePaths.aiAgent.editWorkflow3(agentId, templateId)
					: pagePaths.aiAgent.addWorkflow3(agentId, templateId)
			);
		} else if (templateName === "SupportFlow") {
			navigate(
				isEdit
					? pagePaths.aiAgent.editWorkflow5(agentId, templateId)
					: pagePaths.aiAgent.addWorkflow5(agentId, templateId)
			);
		}
		/* else {
			// Fallback to persona page if template not recognized
			navigate(isEdit ? pagePaths.aiAgent.editPersona(agentId) : pagePaths.aiAgent.addPersona(agentId));
		} */
	};
	const [uploading, setUploading] = useState(false);

	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string>(avatarList[1]);

	const {
		register,
		handleSubmit,
		reset,
		watch,
		setError,
		formState: { errors, isSubmitting, isValid },
	} = useForm<InitFormValues>({
		resolver: zodResolver(initSchema),
		mode: "onChange", // important for real-time validation
		reValidateMode: "onChange",
		defaultValues: {
			agentName: "",
			// agentDescription: "",
		},
	});

	const handleOnSubmit = async (data: InitFormValues) => {
		try {
			// --- CLIENT-SIDE SANITIZATION BEFORE SENDING TO SERVER ---
			const sanitizedAgentName = sanitizeAgentName(data.agentName || "");
			// If sanitization removed/changed content such that constraints break, surface error to user
			if (!sanitizedAgentName) {
				setError("agentName", {
					type: "manual",
					message: "Agent name is empty after sanitization. Please provide a valid name.",
				});
				return;
			}
			if (sanitizedAgentName.length < 3) {
				setError("agentName", {
					type: "manual",
					message: "Agent name is too short after sanitization. Use at least 3 characters.",
				});
				return;
			}
			if (sanitizedAgentName.length > 50) {
				setError("agentName", {
					type: "manual",
					message: "Agent name is too long after sanitization. Maximum 50 characters.",
				});
				return;
			}
			// Final allow-list regex check (match zod schema)
			if (!/^[A-Za-z0-9\- ]+$/.test(sanitizedAgentName)) {
				setError("agentName", {
					type: "manual",
					message: "Agent name contains invalid characters after sanitization.",
				});
				return;
			}
			// ----------------------------------------------------------------

			let avatarUrl = previewUrl;

			if (selectedFile) {
				setUploading(true);
				try {
					const fileRegex = /\.[^.]+$/;
					const filename = selectedFile.name.replace(fileRegex, "");
					const ext = selectedFile.name.split(".").pop()!;

					const {
						data: { presignedUrl, publicUrl },
					} = await getUploadUrl({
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
					setUploading(false);
				}
			}

			// Check if we're updating an existing agent
			if (id) {
				await updateAiAgentDetail({
					id: id,
					changes: {
						description: "", // Empty description since field is commented out
						profilePic: avatarUrl,
					},
				}).unwrap();

				// Navigate directly to workflow, skipping persona page
				const templateName = templateData?.name || "";
				navigateToWorkflow(id, templateName, templateId, true);
			} else {
				const newAgent = await createStepOne({
					// <-- send sanitized name to server
					name: sanitizedAgentName,
					description: "", // Empty description since field is commented out
					profilePic: avatarUrl,
				}).unwrap();
				await updateAiAgentTemplate({
					id: newAgent.id,
					changes: { agentId: newAgent.id, templateId },
				}).unwrap();

				// Navigate directly to workflow, skipping persona page
				const templateName = templateData?.name || "";
				navigateToWorkflow(newAgent.id, templateId ? templateName : "", templateId, false);
			}
		} catch (e) {
			console.log(e);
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

	useEffect(() => {
		if (aiAgentDetail) {
			setPreviewUrl(aiAgentDetail.profilePic || avatarList[1]);
			setSelectedFile(null);
			reset({
				agentName: aiAgentDetail.name,
				// agentDescription: aiAgentDetail.description,
			});
		} else {
			reset({
				agentName: "",
				// agentDescription: "",
			});
			setSelectedFile(null);
		}
	}, [id, aiAgentDetail, reset]);

	useEffect(() => {
		if (!canCreate) {
			navigate(pagePaths.aiAgent.list, { replace: true });
		}
	}, [canCreate, navigate]);

	// Real time Character Counters

	const nameValue = watch("agentName") ?? "";
	// const descValue = watch("agentDescription")?.trim() || "";

	const getCounterColor = (length: number, max: number) => {
		if (length >= max) return "text-red-600"; // exceeded
		if (length >= max * 0.9) return "text-yellow-600"; // warning
		return "text-gray-500"; // normal
	};

	return (
		<>
			<div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
				<div className="relative pl-9.5">
					<BackButton />
					<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">
						{id ? "Edit AI Agent" : "Start creating AI Agents"}
					</h2>
				</div>
			</div>
			<div className="flex flex-wrap items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-2 md:gap-3 lg:gap-4">
				{!id && (
					<>
						<button
							type="button"
							className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
						>
							Select Your Agent
						</button>
						<img
							src="/images/icons/arrow-right.svg"
							alt=""
							className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
						/>
					</>
				)}
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Agent Initialization
				</button>
				{/* <img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				{/* PERSONA NODE - HIDDEN */}
				{/* <button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					AI Agent Persona
				</button> */}
				<img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					AI Workflow
				</button>
				<img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Deployment
				</button>
			</div>
			<form onSubmit={handleSubmit(handleOnSubmit)}>
				<div className="mt-6">
					<div className="block d-block w-21 h-21 relative mb-8">
						<div className="block w-full h-full rounded-full border border-1 border-gray-200 dark:border-gray-800 overflow-hidden">
							<img
								src={previewUrl ?? "/images/dummy/user-2.png"}
								alt="Avatar preview"
								className="w-full h-full object-cover object-top object-center"
							/>
						</div>
						<span
							className="absolute -bottom-1 -right-1 bg-gray-200 dark:bg-gray-600 hover:bg-[var(--brand-500)] border border-2 border-white dark:border-gray-400 flex items-center justify-center w-8 h-8 rounded-full cursor-pointer transition duration-300 hover:[&>img]:brightness-0 hover:[&>img]:invert"
							onClick={() => setOpen(true)}
						>
							<img
								src="/images/icons/camera-icon.svg"
								alt=""
								className="w-4 h-auto filter dark:brightness-0 dark:invert transition duration-300"
							/>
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

					<div className="mb-4 sm:max-w-1/2 md:max-w-2/3 lg:max-w-1/3">
						<CustomInput
							label="Agent Name"
							{...register("agentName", {
								setValueAs: sanitizeAgentName, // <- sanitize at source
							})}
							errMsg={errors.agentName?.message}
							disabled={!!id}
							maxLength={50}
						/>
						<div className={`text-sm mt-1 text-right ${getCounterColor(nameValue.length, 50)}`}>
							{nameValue.length}/50
						</div>
					</div>
					{/* <div className="mb-4">
						<CustomTextArea
							label="Agent Description"
							{...register("agentDescription")}
							placeholder="Briefly describe what this agent will do..."
							className="w-full h-32 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
							errMsg={errors.agentDescription?.message}
						/>
						<div className={`text-sm mt-1 text-right ${getCounterColor(descValue.length, 250)}`}>
							{descValue.length}/250
						</div>
					</div> */}
					<div className="flex items-center justify-center">
						<button
							disabled={
								isSubmitting || uploading || isLoading || updatingTemplate || updatingDetail || !isValid
							}
							type="submit"
							className={`inline-flex items-center justify-center py-2 px-3 min-h-11 font-semibold rounded-[8px] transition min-w-90
                        ${
							isSubmitting || uploading || isLoading || updatingTemplate || updatingDetail || !isValid
								? "bg-gray-400 text-gray-200 cursor-not-allowed"
								: "bg-brand-600 hover:bg-[var(--brand-500)] text-white cursor-pointer"
						}`}
						>
							{(isSubmitting || uploading || isLoading || updatingTemplate || updatingDetail) && (
								<div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
							)}
							{uploading
								? "Uploading…"
								: isLoading || updatingTemplate || updatingDetail
									? "Saving…"
									: id
										? "Update"
										: "Next"}
						</button>
					</div>
				</div>
			</form>
		</>
	);
};

export default AddAiAgentInitializationPage;
