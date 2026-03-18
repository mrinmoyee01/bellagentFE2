import { useEffect, useRef, useState } from "react";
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
import { Tooltip } from "@mui/material";

const colorOptions = [
	{ label: "Purple", code: "#D6D3FF" },
	{ label: "Yellow", code: "#FEDF89" },
	{ label: "Green", code: "#AAF0C4" },
	{ label: "Blue", code: "#B9E6FE" },
	{ label: "Pink", code: "#FCCEEE" },
];

const MAX_NAME_CHARS = 50;
type WorkflowStep = Parameters<(typeof pagePaths)["aiAgent"]["workflow"]>[1];

const TEMPLATE_WORKFLOW_STEPS: Record<string, WorkflowStep> = {
	leadlens: 0,
	"template-1-chatbot": 1,
	"template-1-chatbot-v2": 4,
	"template-5": 5,
	"template-1-email": 2,
	"template-3": 3,
};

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
			.transform((v) => sanitizeFreeText(v)) // trim + clean
			.refine((v) => v.length >= 3, {
				message: "Agent name must be at least 3 characters",
			})
			.refine((v) => v.length <= MAX_NAME_CHARS, {
				message: `Agent name can not be more than ${MAX_NAME_CHARS} characters`,
			})
			.refine((v) => /^[A-Za-z0-9\- ]+$/.test(v), {
				message: "Only letters, numbers, spaces and dashes allowed",
			}),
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
	const [selectedColor, setSelectedColor] = useState<string | null>("#D6D3FF");
	const [open, setOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
	const ALLOWED_TYPES = ["image/png", "image/jpeg"];
	const [fileError, setFileError] = useState<string>("");
	const [isLocked, setIsLocked] = useState(false);
	const [isChanged, setIsChanged] = useState(false);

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

	// const nameValue = watch("agentName") ?? "";

	/* const getCounterColor = (length: number, max: number) => {
		if (length >= max) return "text-red-600";
		if (length >= max * 0.9) return "text-yellow-600";
		return "text-gray-500";
	}; */

	const navigateToWorkflow = (agentId: string, templateSlug: string, templateId: string, isEdit = false) => {
		const step = TEMPLATE_WORKFLOW_STEPS[templateSlug];
		// console.log(step, TEMPLATE_WORKFLOW_STEPS, templateSlug);
		if (step === undefined) {
			console.warn(`Unsupported template for workflow navigation: ${templateSlug}`);
			return;
		}

		const mode: Parameters<(typeof pagePaths)["aiAgent"]["workflow"]>[0] = isEdit ? "edit" : "add";
		const templateQuery = templateId?.trim() ? templateId : undefined;
		navigate(pagePaths.aiAgent.workflow(mode, step, agentId, templateQuery));
	};

	useEffect(() => {
		if (!id || !aiAgentDetail) {
			setIsChanged(false);
			return;
		}

		const originalData = {
			name: aiAgentDetail.name || "",
			colorCode: aiAgentDetail.colorCode || "",
			profilePic: aiAgentDetail.profilePic || "",
		};

		const currentData = {
			name: sanitizeFreeText(watch("agentName") || ""),
			colorCode: selectedColor || "",
			profilePic: selectedFile ? "new_upload" : previewUrl || "",
		};

		setIsChanged(JSON.stringify(originalData) !== JSON.stringify(currentData));
	}, [id, aiAgentDetail, watch("agentName"), selectedColor, selectedFile, previewUrl]);

	const handleOnSubmit = async (data: InitFormValues) => {
		setIsLocked(true);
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
					// toast.error("You haven’t made any changes. Please modify something before updating.");
					const templateSlug = templateData?.slug || "";
					navigateToWorkflow(id, templateSlug, templateId, true);
					return;
				}
			}

			if (selectedFile) {
				setFileError("");
				// TYPE Validation Safety
				if (!ALLOWED_TYPES.includes(selectedFile?.type)) {
					setFileError("Only JPG and PNG files are allowed.");
					return;
				}

				// SIZE Validation Safety
				if (selectedFile?.size > MAX_FILE_SIZE) {
					setFileError("File size cannot exceed 5MB.");
					return;
				}
				setUploading(true);
				try {
					const fileRegex = /\.[^.]+$/;
					const filename = selectedFile?.name.replace(fileRegex, "");
					const ext = selectedFile.name.split(".").pop()!;
					const {
						data: { presignedUrl, publicUrl },
					} = await getUploadUrl({
						filename_frontend: filename || "",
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
				setIsLocked(true);
				await updateAiAgentDetail({
					id: id,
					changes: {
						name: sanitizedAgentName,
						description: "",
						colorCode: selectedColor || "",
						profilePic: selectedColor ? "" : avatarUrl,
					},
				}).unwrap();

				const templateSlug = templateData?.slug || "";
				navigateToWorkflow(id, templateSlug, templateId, true);
			} else {
				const newAgent = await createStepOne({
					name: sanitizedAgentName,
					description: "",
					colorCode: selectedColor || "",
					profilePic: selectedColor ? "" : avatarUrl,
				}).unwrap();

				setIsLocked(true);

				await updateAiAgentTemplate({
					id: newAgent.id,
					changes: { agentId: newAgent.id, templateId },
				}).unwrap();

				const templateSlug = templateData?.slug || "";
				navigateToWorkflow(newAgent.id, templateId ? templateSlug : "", templateId, false);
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

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	return (
		<>
			{/* --- Stepper Navigation --- */}
			<div className="agentCreate-steps">
				{["1. Framework", "2. Setup", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
					<div key={index} className="step-btnset">
						<span className={`step-btn ${index === 1 ? "active" : ""}`}>
							{index < 1 && <img src="/images/icons/check-circle.svg" alt="" className="step-check" />}
							{step}
						</span>
						{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
					</div>
				))}
			</div>
			<div className="agent-create-header">
				<h2>
					<span>Selected Framework:</span> {templateData?.name}
				</h2>
				<span className="sm-txt text-gray-600 dark:text-gray-200">{templateData?.longDescription}</span>
			</div>
			{/* <p className="text-center text-gray-500 mb-10">{templateData?.description}</p> */}

			<form onSubmit={handleSubmit(handleOnSubmit)} className="agent-create-form">
				{id && <h4>Edit automation details</h4>}
				<div className="flex flex-wrap align-start">
					<div className="flex flex-col w-full flex-1 sm:max-w-[calc(100%-240px)]">
						{/* Agent Name */}
						<div className="mb-0">
							{id ? (
								<label className="field-label">Add a name for your agent that fits your use case</label>
							) : (
								<label className="field-label required">Set a display name for your agent.</label>
							)}
							<div className="relative [&_input]:!pr-9 [&_input]:!min-h-[62px]">
								<CustomInput
									label={""}
									{...register("agentName")}
									errMsg={errors.agentName?.message}
									maxLength={MAX_NAME_CHARS}
									onBlur={(e) => {
										const sanitized = sanitizeFreeText(e.target.value);
										if (sanitized !== e.target.value)
											setValue("agentName", sanitized, {
												shouldValidate: true,
												shouldDirty: true,
											});
									}}
									placeholder="Enter agent name"
									disabled={isLocked}
								/>
								<Tooltip
									arrow
									placement="top"
									// title="This will be the final deployed agent name (e.g., “AI Service Agent”). It can be
									// customized to match your brand and edited anytime before deployment."
									title="Displayed when your agent is shared or embedded. May be changed at any time."
								>
									<span className="icon-btn sm absolute top-4 right-1">
										<img src="/images/icons/help-circle.svg" alt="help" className="default !w-4" />
									</span>
								</Tooltip>
							</div>
							{/* <div className={`field-character ${getCounterColor(nameValue.length, MAX_NAME_CHARS)}`}>
								{nameValue.length}/50
							</div> */}
						</div>
						{fileError && <p className="text-red-600 text-sm mt-2">{fileError}</p>}
						{/* --- Custom Dropdown for Color or Image --- */}
						<div
							ref={dropdownRef}
							className="relative"
							style={{ pointerEvents: isLocked ? "none" : "auto" }}
						>
							{/* <label className="field-label">Upload an image or pick a color for your agent.</label> */}
							<label className="field-label">
								{templateData?.slug === "template-3"
									? "Pick a color for your agent."
									: "Upload an image or pick a color for your agent."}
							</label>

							<div className="relative">
								<button
									type="button"
									disabled={isLocked}
									onClick={() => !isLocked && setOpen((prev) => !prev)}
									className={`flex justify-start items-center w-full min-h-[62px] px-4 py-3 pr-10 gap-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer relative
                                    ${isLocked ? "opacity-50 cursor-not-allowed" : ""}`}
								>
									{previewUrl ? (
										// If image selected → show small thumbnail
										<img
											src={previewUrl}
											className="w-6 h-6 rounded-full object-cover"
											alt="preview"
										/>
									) : (
										// Otherwise color circle
										<span
											className="inline-flex w-6 h-6 rounded-full"
											style={{
												backgroundColor: selectedColor ? selectedColor : "#F4F4F5",
											}}
										></span>
									)}

									<span className="truncate text-left">
										{selectedFile
											? selectedFile.name
											: selectedColor
												? colorOptions.find((c) => c.code === selectedColor)?.label
												: "Select or upload"}
									</span>
									<svg
										className={`w-4 h-4 ml-2 transform transition-transform absolute top-1/2 right-2 translate-y-[-50%] ${open ? "rotate-180" : ""}`}
										fill="none"
										stroke="currentColor"
										strokeWidth={2}
										viewBox="0 0 24 24"
									>
										<path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
									</svg>
								</button>

								{open && (
									<div className="absolute z-10 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg py-2 text-sm">
										{/* Upload Option */}

										{templateData?.slug !== "template-3" && (
											<>
												<div
													className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
													onClick={() => {
														if (isLocked) return;
														const input = document.createElement("input");
														input.type = "file";
														input.accept = "image/png, image/jpeg";
														input.onchange = (e: any) => {
															const file: File | undefined = e.target.files?.[0];
															if (!file) return;

															// Reset previous error
															setFileError("");

															// Validate type
															if (!ALLOWED_TYPES.includes(file.type)) {
																setFileError("Only JPG and PNG files are allowed.");
																return;
															}

															// Validate size
															if (file.size > MAX_FILE_SIZE) {
																setFileError("File size cannot exceed 5MB.");
																return;
															}

															// Valid file → update state
															setSelectedFile(file);
															setSelectedColor(null);
															setPreviewUrl(URL.createObjectURL(file));
															setOpen(false);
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
														className="w-4 h-4 text-gray-500 dark:text-gray-200"
													>
														<path
															strokeLinecap="round"
															strokeLinejoin="round"
															d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 10l-4-4m0 0L8 10m4-4v12"
														/>
													</svg>
													<span className="text-gray-700 dark:text-gray-200">
														Upload a JPG or PNG file (max 5MB)
													</span>
												</div>

												<hr className="my-1 border-gray-200 dark:border-gray-700" />
											</>
										)}

										{/* Color Options */}
										{colorOptions.map((color) => (
											<div
												key={color.code}
												className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 ${
													selectedColor === color.code ? "" : ""
												}`}
												onClick={() => {
													if (isLocked) return;
													setSelectedColor(color.code);
													setSelectedFile(null);
													setPreviewUrl("");
													setOpen(false);
												}}
											>
												<span
													className="w-6 h-6 rounded-full border border-gray-300"
													style={{ backgroundColor: color.code }}
												></span>
												<span className="text-[16px] leading-[20px] text-gray-900 dark:text-gray-100">
													{color.label}
												</span>
												{selectedColor === color.code && (
													<svg
														xmlns="http://www.w3.org/2000/svg"
														fill="none"
														viewBox="0 0 24 24"
														strokeWidth={2.5}
														stroke="currentColor"
														className="w-4 h-4 ml-auto text-indigo-500"
													>
														<path
															strokeLinecap="round"
															strokeLinejoin="round"
															d="M5 13l4 4L19 7"
														/>
													</svg>
												)}
											</div>
										))}
									</div>
								)}
							</div>
						</div>
					</div>
					<div className="flex flex-col w-full sm:w-[240px] sm:pl-8 mt-8 sm:mt-0">
						{/* Preview */}
						<div className="flex flex-col items-center gap-2">
							<span className="text-sm text-gray-700 dark:text-gray-100 mb-3">Preview of agent</span>
							<div
								className="new-user-circle w-[122px] h-[122px] "
								style={{
									backgroundColor: selectedColor
										? selectedColor
										: previewUrl
											? "transparent"
											: "#F4F4F5", // subtle neutral background for first time
									// borderColor: selectedColor ? selectedColor : "#D1D5DB",
									color: selectedColor ? "#181d27" : "#6B7280", // white text for colored, gray for neutral
								}}
							>
								{selectedColor ? (
									// If color chosen → initials
									<span>
										{(() => {
											const displayName = watch("agentName")?.trim() || "";
											const initials =
												displayName
													.split(" ")
													.map((w) => w.charAt(0).toUpperCase())
													.join("")
													.slice(0, 2) || "A1";
											return initials;
										})()}
									</span>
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
						</div>
					</div>
				</div>

				{/* Submit */}

				<div className="flex justify-center mt-12">
					<button
						type="submit"
						disabled={
							isSubmitting ||
							uploading ||
							isLoading ||
							updatingTemplate ||
							updatingDetail ||
							!isValid ||
							(!id && !selectedColor && !selectedFile)
						}
						className={`site-btn md2 w-full ${
							isSubmitting ||
							uploading ||
							isLoading ||
							updatingTemplate ||
							updatingDetail ||
							!isValid ||
							(!id && !selectedColor && !selectedFile)
								? "bg-gray-400 text-gray-200 cursor-not-allowed"
								: ""
						}`}
					>
						{uploading
							? "Uploading…"
							: isLoading || updatingTemplate || updatingDetail
								? "Saving…"
								: id
									? isChanged
										? "Save & Continue"
										: "Update"
									: "Continue to customization"}
					</button>
				</div>
			</form>
		</>
	);
};

export default AddAiAgentInitializationPage;
