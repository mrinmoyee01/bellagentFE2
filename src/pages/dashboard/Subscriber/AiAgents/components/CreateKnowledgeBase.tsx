import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, type ChangeEvent, type FC } from "react";
// import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
// import { useParams } from "react-router-dom";
import { getUserFriendlyName, checkDuplicateFile } from "@/helpers/utils";
import { IS_DEVELOPMENT } from "@/configs/env";
import { toast } from "react-toastify";

interface ModalResponse {
	link: string[];
	prompt: string;
	deletedLinks?: string[];
}

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: ModalResponse) => void;
	onDelete: (file: string) => Promise<void>;
	initialData?: { link?: string[]; prompt: string };
	canModifyFiles?: boolean;
	readOnly?: boolean;
	isParentSaving?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;
const MAX_FILES_LABEL = "five";

const uploadSchema = z.object({
	prompt: z.string(),
});

type FormValues = z.infer<typeof uploadSchema>;

const toInitialLinks = (data?: ModalProps["initialData"]): string[] => {
	if (!data) return [];
	if (Array.isArray(data.link) && data.link.length) return data.link.filter(Boolean);
	return [];
};

const CreateKnowledgeBase: FC<ModalProps> = ({
	open,
	onClose,
	onSubmit,
	// onDelete,
	initialData,
	canModifyFiles = true,
	readOnly = false,
	isParentSaving = false,
}) => {
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();

	const [uploading, setUploading] = useState(false);

	const [existingLinks, setExistingLinks] = useState<string[]>(() => toInitialLinks(initialData));
	const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
	const [fileError, setFileError] = useState<string | null>(null);
	const [deletedExistingLinks, setDeletedExistingLinks] = useState<string[]>([]);

	// console.log(initialData, "existingLinks");
	// const { id: nodeId } = useParams<{ id: string }>();

	const {
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(uploadSchema),
		mode: "onSubmit",
		defaultValues: {
			prompt: initialData?.prompt ?? "",
		},
	});

	const fileInputRef = useRef<HTMLInputElement | null>(null);

	// Reset on open
	useEffect(() => {
		if (open) {
			reset({
				prompt: initialData?.prompt ?? "",
			});
			setExistingLinks(toInitialLinks(initialData));
			setQueuedFiles([]);
			setFileError(null);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	}, [open, initialData, reset]);

	const validateFiles = (files: File[]) => {
		const validExtensions = ["pdf", "doc", "docx", "txt"];
		for (const file of files) {
			const ext = file.name.split(".").pop()?.toLowerCase();
			if (!ext || !validExtensions.includes(ext)) {
				return `${file.name} is not a valid format. Accepted formats: PDF, DOC, DOCX, TXT.`;
			}
			if (file.size > MAX_FILE_SIZE) {
				return `${file.name} exceeds the 5MB size limit.`;
			}
		}
		return null;
	};

	const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
		if (!canModifyFiles) return;
		setFileError(null);

		const list = event.target.files ? Array.from(event.target.files) : [];
		if (fileInputRef.current) fileInputRef.current.value = "";
		if (!list.length) return;

		const totalSelected = existingLinks.length + queuedFiles.length + list.length;
		if (totalSelected > MAX_FILES) {
			setFileError(`You can upload up to ${MAX_FILES} files. Remove files before adding new ones.`);
			return;
		}

		const validationMessage = validateFiles(list);
		if (validationMessage) {
			setFileError(validationMessage);
			return;
		}

		const existingNames = [
			...existingLinks.map((link) => getUserFriendlyName(link) || link),
			...queuedFiles.map((f) => f.name),
		];
		for (const file of list) {
			const duplicateError = checkDuplicateFile(file, existingNames);
			if (duplicateError) {
				setFileError(duplicateError);
				return;
			}
			existingNames.push(file.name);
		}

		setFileError(null);
		setQueuedFiles((prev) => [...prev, ...list]);
	};

	const removeExistingFile = async (index: number, url: string) => {
		if (!canModifyFiles) return;
		// if (nodeId) {
		// 	setUploading(true);
		// 	await onDelete(url);
		// 	setUploading(false);
		// }
		const fileName = getUserFriendlyName(url) || decodeURIComponent(url.split("/").pop() || "Document");
		// mark as soft deleted
		setDeletedExistingLinks((prev) => [...prev, url]);

		// remove from UI
		setExistingLinks((prev) => prev.filter((_, idx) => idx !== index));

		setFileError(null);
		toast.info(`${fileName} marked for deletion. Click Save to confirm.`);
	};

	const removeQueuedFile = (index: number) => {
		if (!canModifyFiles) return;
		setQueuedFiles((prev) => prev.filter((_, idx) => idx !== index));
		setFileError(null);
	};

	const hasFiles = canModifyFiles ? existingLinks.length + queuedFiles.length > 0 : existingLinks.length > 0;
	const totalFiles = canModifyFiles ? existingLinks.length + queuedFiles.length : existingLinks.length;

	const formatFileName = (name: string) => {
		return name;
	};

	// SUBMIT
	const onFormSubmit = handleSubmit(async (data) => {
		if (!hasFiles) {
			setFileError("Please upload at least one file.");
			return;
		}

		setUploading(true);
		setFileError(null);
		try {
			const newlyUploadedLinks = [];

			for (const file of queuedFiles) {
				const filename = file.name.replace(/\.[^.]+$/, "");
				const ext = file.name.split(".").pop()!;
				const { data: presigned } = await getPresignedUrl({
					filename_frontend: filename,
					extension: ext,
				}).unwrap();

				await fetch(presigned.presignedUrl, {
					method: "PUT",
					headers: { "Content-Type": file.type },
					body: file,
				});

				newlyUploadedLinks.push(presigned.publicUrl);
			}

			const finalLinks = [...existingLinks, ...newlyUploadedLinks];

			onSubmit({
				link: finalLinks,
				prompt: data.prompt,
				deletedLinks: deletedExistingLinks,
			});
		} catch (err) {
			console.error("Upload error", err);
			setFileError("We were unable to upload your file(s). Please try again.");
		} finally {
			setUploading(false);
		}
	});

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: { width: "100%", maxWidth: "1000px", borderRadius: "10px" },
			}}
		>
			<DialogTitle className="flex items-center justify-between">
				<span>Create Your Knowledge Base</span>
				{/* <Tooltip title="Read Documentation">
					<button className="icon-btn md" onClick={() => window.open("https://docs.google.com/", "_blank")}>
						<DescriptionOutlinedIcon fontSize="medium" />
					</button>
				</Tooltip> */}
			</DialogTitle>

			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					<div className="mb-4">
						{IS_DEVELOPMENT ? (
							<div className="flex flex-col gap-2 mb-3 text-[12px] dark:text-gray-100 leading-[16px] p-4 bg-gray-100/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-[10px]">
								<p>We power your agent with knowledge from your own sources.</p>
								<p>
									Documents you upload (files, notes, or reference materials) which the agent can use
									dynamically to stay up to date.
								</p>
								<p>Please follow the step carefully.</p>
								<p>
									Upload any documentation that will help the agent better understand your business
									and use information that supports conversion.
								</p>
								<p className="mt-1.5">
									<strong>Examples of helpful materials include:</strong>
								</p>
								<ul className="list-disc list-inside flex flex-col gap-1">
									<li>Case studies or testimonials</li>
									<li>Messaging that explains your value proposition, products, or services</li>
									<li>Sales scripts, FAQs, or internal talking points</li>
								</ul>
								<p>
									The information does not need to be organized. The agent will structure and learn
									from it automatically.
								</p>
							</div>
						) : (
							<label className="field-label">
								Provide as much data in the form of documents, FAQs, or guides your agent can reference
								to answer questions accurately.
							</label>
						)}

						{/* UPLOAD */}
						<label className="upload-box">
							<input
								type="file"
								multiple
								accept=".pdf,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" //.doc,.docx, as not supported in backend yet.
								ref={(el) => {
									fileInputRef.current = el;
								}}
								onChange={handleFileSelection}
								disabled={isSubmitting || uploading || !canModifyFiles || readOnly}
								className="upload-input"
							/>

							<div className="inner-box">
								<span className="ico">
									<img src="/images/icons/upload-file-icon.svg" alt="" className="w-6" />
								</span>
								<span className="tl">Upload Documents</span>
								<span className="txt-msg">
									Drag or upload up to {MAX_FILES_LABEL} documents (PDF, DOC, DOCX, TXT) (max 5MB
									each)
								</span>
							</div>
						</label>
						{!canModifyFiles && (
							<p className="text-xs text-red-500 mt-2">
								Knowledge base files can only be managed while creating a new agent.
							</p>
						)}

						{/* ERRORS */}
						{(fileError || errors.prompt?.message) && (
							<p className="text-red-500 text-sm mt-1">{fileError || errors.prompt?.message}</p>
						)}

						{/* SHOW FILE LIST */}
						{hasFiles && (
							<div className="selected-file-list mt-2">
								<span className="file-tl">
									Selected files ({totalFiles}/{MAX_FILES}):
								</span>
								<div className="flex flex-col gap-2 mt-1 w-full items-start">
									{existingLinks.map((link, idx) => (
										<div key={`existing-${idx}`} className="file-name !w-auto !max-w-full">
											<span className="file-name-text">
												<span
													className="file-name-truncate"
													title={getUserFriendlyName(link) || `Existing document ${idx + 1}`}
												>
													{formatFileName(
														getUserFriendlyName(link) || `Existing document ${idx + 1}`
													)}
												</span>
											</span>
											{canModifyFiles && (
												<button
													type="button"
													className="del"
													onClick={() => removeExistingFile(idx, link)}
												>
													<img src="/images/icons/delete-icon-3.svg" alt="Remove file" />
												</button>
											)}
										</div>
									))}
									{canModifyFiles &&
										queuedFiles.map((file, idx) => (
											<div
												key={`pending-${file.name}-${idx}`}
												className="file-name !w-auto !max-w-full"
											>
												<span className="file-name-text">
													<span className="file-name-truncate" title={file.name}>
														{formatFileName(file.name)}
													</span>
													<span className="file-size">
														{(file.size / (1024 * 1024)).toFixed(2)} MB
													</span>
												</span>
												<button
													type="button"
													className="del"
													onClick={() => removeQueuedFile(idx)}
												>
													<img src="/images/icons/delete-icon-3.svg" alt="Remove file" />
												</button>
											</div>
										))}
								</div>
							</div>
						)}
					</div>

					{deletedExistingLinks.length > 0 && (
						<div className="mt-2 text-xs text-orange-600">
							{deletedExistingLinks.length} file(s) will be deleted after saving.
						</div>
					)}

					{/* BUTTONS */}
					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
						<button
							type="button"
							className="site-btn border-btn gray v2 md danger"
							onClick={onClose}
							disabled={isSubmitting || uploading}
						>
							{readOnly ? "Close" : "Cancel"}
						</button>

						{!readOnly && (
							<button
								type="submit"
								className="site-btn md"
								disabled={isSubmitting || uploading || isParentSaving || !hasFiles}
							>
								{uploading || isParentSaving ? "Processing…" : "Save"}
							</button>
						)}
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default CreateKnowledgeBase;
