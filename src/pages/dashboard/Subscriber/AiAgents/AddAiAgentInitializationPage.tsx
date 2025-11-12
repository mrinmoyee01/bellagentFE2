import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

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
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";
import { toast } from "react-toastify";

const colorOptions = [
	{ label: "Purple", code: "#9747FF" },
	{ label: "Yellow", code: "#FAB02A" },
	{ label: "Green", code: "#31BB7B" },
	{ label: "Blue", code: "#00AEFF" },
	{ label: "Pink", code: "#FE2802" },
];

const MAX_NAME_CHARS = 50;

const sanitizeFreeText = (value: string) => {
	if (!value) return "";
	let s = value.normalize("NFC");
	s = s.replace(/[\u200B-\u200D\uFEFF]/g, "");
	s = s.replace(/[\u0000-\u001F\u007F-\u009F]/g, "");
	s = s.replace(/<[^>]*>/g, "");
	s = s.trim().replace(/\s+/g, " ");
	return s;
};

const initSchema = z
	.object({
		agentName: z
			.string()
			.trim()
			.min(3, "Agent name must be at least 3 characters")
			.max(MAX_NAME_CHARS, `Agent name can not be more than ${MAX_NAME_CHARS} characters`)
			.regex(/^[A-Za-z0-9\- ]+$/, "Only letters, numbers, spaces and dashes allowed"),
	})
	.strict();

type InitFormValues = z.infer<typeof initSchema>;

const AddAiAgentInitializationPage = () => {
	const templateId = new URLSearchParams(location.search).get("templateId") ?? "";
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();

	const { canCreate } = useAgentCreationAllowance();

	const [updateAiAgentTemplate, { isLoading: updatingTemplate }] = useUpdateAiAgentTemplateMutation();
	const [updateAiAgentDetail, { isLoading: updatingDetail }] = useUpdateAiAgentMutation();
	const { data: aiAgentDetail } = useGetAiAgentQuery(id!, { skip: !id });
	const { data: templateData } = useGetTemplateQuery(templateId, { skip: !templateId });
	const [createStepOne, { isLoading }] = useCreateAiAgentStepOneMutation();
	const [getUploadUrl] = useGetPresignedS3UrlMutation();

	const [uploading, setUploading] = useState(false);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string>("");
	const [selectedColor, setSelectedColor] = useState<string | null>(null);
	const [open, setOpen] = useState(false);

	const {
		register,
		handleSubmit,
		reset,
		setError,
		setValue,
		watch,
		formState: { errors, isSubmitting, isValid },
	} = useForm<InitFormValues>({
		resolver: zodResolver(initSchema),
		mode: "onChange",
		reValidateMode: "onChange",
		defaultValues: { agentName: "" },
	});

	const nameValue = watch("agentName") ?? "";

	const getCounterColor = (length: number, max: number) => {
		if (length >= max) return "text-red-600";
		if (length >= max * 0.9) return "text-yellow-600";
		return "text-gray-500";
	};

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
	};

	const handleOnSubmit = async (data: InitFormValues) => {
		try {
			const sanitizedAgentName = sanitizeFreeText(data.agentName || "");
			if (!sanitizedAgentName || sanitizedAgentName.length < 3) {
				setError("agentName", { type: "manual", message: "Please enter a valid agent name." });
				return;
			}

			let avatarUrl = previewUrl;

			// 🟡 only edit mode  changes detect
			if (id && aiAgentDetail) {
				const originalData = {
					name: aiAgentDetail.name || "",
					colorCode: aiAgentDetail.colorCode || "",
					profilePic: aiAgentDetail.profilePic || "",
				};

				const currentData = {
					name: sanitizedAgentName || "",
					colorCode: selectedColor || "",
					profilePic: selectedFile ? "new_upload" : previewUrl || "",
				};

				const isChanged = JSON.stringify(originalData) !== JSON.stringify(currentData);

				if (!isChanged) {
					toast.error("You haven’t made any changes. Please modify something before updating.");
					return;
				}
			}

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

			if (id) {
				await updateAiAgentDetail({
					id: id,
					changes: {
						name: sanitizedAgentName,
						description: "",
						colorCode: selectedColor || "",
						profilePic: selectedColor ? "" : avatarUrl,
					},
				}).unwrap();

				const templateName = templateData?.name || "";
				navigateToWorkflow(id, templateName, templateId, true);
			} else {
				const newAgent = await createStepOne({
					name: sanitizedAgentName,
					description: "",
					colorCode: selectedColor || "",
					profilePic: selectedColor ? "" : avatarUrl,
				}).unwrap();

				await updateAiAgentTemplate({
					id: newAgent.id,
					changes: { agentId: newAgent.id, templateId },
				}).unwrap();

				const templateName = templateData?.name || "";
				navigateToWorkflow(newAgent.id, templateId ? templateName : "", templateId, false);
			}
		} catch (e) {
			console.log(e);
		}
	};

	useEffect(() => {
		if (aiAgentDetail) {
			setPreviewUrl(aiAgentDetail?.profilePic || "");
			setSelectedColor(aiAgentDetail?.colorCode || null);
			reset({ agentName: aiAgentDetail.name });
		} else {
			reset({ agentName: "" });
			setSelectedFile(null);
		}
	}, [id, aiAgentDetail, reset]);

	useEffect(() => {
		if (!canCreate) navigate(pagePaths.aiAgent.list, { replace: true });
	}, [canCreate, navigate]);

	return (
		<>
			{/* --- Stepper Navigation --- */}
			<div className="flex justify-center items-center gap-2 mt-6 mb-10">
				{["1. Template", "2. Setup", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
					<div key={index} className="flex items-center gap-2">
						<span
							className={`px-3 py-1 rounded-full text-sm font-medium ${
								index === 1
									? "bg-indigo-100 text-indigo-700 border border-indigo-400"
									: "bg-gray-100 text-gray-600"
							}`}
						>
							{step}
						</span>
						{index < 4 && <span className="text-gray-400">›</span>}
					</div>
				))}
			</div>

			<h2 className="text-center text-2xl font-semibold mb-3 text-gray-900 dark:text-white">
				You have chosen: <span className="text-indigo-600">{templateData?.name}</span>
			</h2>
			<p className="text-center text-gray-500 mb-10">{templateData?.description}</p>

			<form onSubmit={handleSubmit(handleOnSubmit)} className="max-w-lg mx-auto">
				{/* Agent Name */}
				<div className="mb-6">
					<label className="text-sm font-medium text-gray-700 mb-2 block">Add a name for your agent</label>
					<CustomInput
						label={""}
						{...register("agentName")}
						errMsg={errors.agentName?.message}
						maxLength={MAX_NAME_CHARS}
						onBlur={(e) => {
							const sanitized = sanitizeFreeText(e.target.value);
							if (sanitized !== e.target.value)
								setValue("agentName", sanitized, { shouldValidate: true, shouldDirty: true });
						}}
						placeholder="Enter agent name"
					/>
					<div className={`text-sm mt-1 text-right ${getCounterColor(nameValue.length, MAX_NAME_CHARS)}`}>
						{nameValue.length}/50
					</div>
				</div>

				{/* --- Custom Dropdown for Color or Image --- */}
				<div className="mb-6 relative">
					<label className="text-sm font-medium text-gray-700 mb-2 block">
						Upload an image or pick a color
					</label>

					<div className="relative">
						<button
							type="button"
							onClick={() => setOpen((prev) => !prev)}
							className="w-full border rounded-md py-2 px-3 text-sm flex items-center justify-between focus:ring-indigo-500 focus:border-indigo-500"
						>
							<span>
								{selectedFile
									? selectedFile.name
									: selectedColor
										? colorOptions.find((c) => c.code === selectedColor)?.label
										: "Select or upload"}
							</span>
							<svg
								className={`w-4 h-4 ml-2 transform transition-transform ${open ? "rotate-180" : ""}`}
								fill="none"
								stroke="currentColor"
								strokeWidth={2}
								viewBox="0 0 24 24"
							>
								<path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
							</svg>
						</button>

						{open && (
							<div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-md shadow-lg py-2 text-sm">
								{/* Upload Option */}
								<div
									className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
									onClick={() => {
										const input = document.createElement("input");
										input.type = "file";
										input.accept = "image/png, image/jpeg";
										input.onchange = (e: any) => {
											const file = e.target.files?.[0];
											if (file) {
												setSelectedFile(file);
												setSelectedColor(null);
												setPreviewUrl(URL.createObjectURL(file));
												setOpen(false);
											}
										};
										input.click();
									}}
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
										strokeWidth={2}
										stroke="currentColor"
										className="w-4 h-4 text-gray-500"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 10l-4-4m0 0L8 10m4-4v12"
										/>
									</svg>
									<span className="text-gray-700">Upload a JPG or PNG file (max 5MB)</span>
								</div>

								<hr className="my-1 border-gray-200" />

								{/* Color Options */}
								{colorOptions.map((color) => (
									<div
										key={color.code}
										className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-100 ${
											selectedColor === color.code ? "bg-gray-100" : ""
										}`}
										onClick={() => {
											setSelectedColor(color.code);
											setSelectedFile(null);
											setPreviewUrl("");
											setOpen(false);
										}}
									>
										<span
											className="w-3.5 h-3.5 rounded-full border border-gray-300"
											style={{ backgroundColor: color.code }}
										></span>
										<span className="text-gray-800">{color.label}</span>
										{selectedColor === color.code && (
											<svg
												xmlns="http://www.w3.org/2000/svg"
												fill="none"
												viewBox="0 0 24 24"
												strokeWidth={2.5}
												stroke="currentColor"
												className="w-4 h-4 ml-auto text-indigo-500"
											>
												<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
											</svg>
										)}
									</div>
								))}
							</div>
						)}
					</div>

					{/* Preview */}
					<div className="mt-4 flex items-center gap-3">
						<div
							className="w-12 h-12 rounded-full border flex items-center justify-center text-sm font-bold transition-all duration-200"
							style={{
								backgroundColor: selectedColor ? selectedColor : previewUrl ? "transparent" : "#F4F4F5", // subtle neutral background for first time
								borderColor: selectedColor ? selectedColor : "#D1D5DB",
								color: selectedColor ? "#FFFFFF" : "#6B7280", // white text for colored, gray for neutral
							}}
						>
							{selectedColor ? (
								// If color chosen → initials
								<span>{watch("agentName")?.substring(0, 2).toUpperCase() || "A1"}</span>
							) : previewUrl ? (
								// If image uploaded → show image
								<img
									src={previewUrl}
									alt="Agent preview"
									className="w-full h-full rounded-full object-cover"
								/>
							) : (
								// Default state (first time)
								<span>A1</span>
							)}
						</div>
						<span className="text-sm text-gray-500">Preview of agent</span>
					</div>
				</div>

				{/* Submit */}

				<div className="flex justify-center">
					<button
						type="submit"
						disabled={
							isSubmitting ||
							uploading ||
							isLoading ||
							updatingTemplate ||
							updatingDetail ||
							!isValid ||
							(!id && !selectedColor && !selectedFile) // 👈 create mode এ color বা image না থাকলে disable
						}
						className={`w-full py-2 mt-3 rounded-md font-semibold transition-all ${
							isSubmitting ||
							uploading ||
							isLoading ||
							updatingTemplate ||
							updatingDetail ||
							!isValid ||
							(!id && !selectedColor && !selectedFile)
								? "bg-gray-400 text-gray-200 cursor-not-allowed"
								: "bg-indigo-600 hover:bg-indigo-500 text-white"
						}`}
					>
						{uploading
							? "Uploading…"
							: isLoading || updatingTemplate || updatingDetail
								? "Saving…"
								: id
									? "Update"
									: "Continue to configuration"}
					</button>
				</div>
			</form>
		</>
	);
};

export default AddAiAgentInitializationPage;
