import { Dialog, DialogTitle, DialogContent, Tooltip, IconButton } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState, type FC } from "react";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import { getUserFriendlyName } from "@/helpers/utils";

interface ModalResponse {
	link: string;
	prompt: string;
}

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: ModalResponse) => void;
	initialData?: { link: string; prompt: string };
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Dynamic Zod Schema
const createUploadSchema = (hasExistingFile: boolean) =>
	z.object({
		file: z
			.any()
			.refine((files: FileList | undefined) => {
				if (hasExistingFile && (!files || files.length === 0)) return true;
				return files && files.length === 1;
			}, "File is required")
			.refine((files: FileList | undefined) => {
				if (!files || files.length === 0) return true;
				return files[0].name.toLowerCase().endsWith(".pdf");
			}, "Only PDF files are allowed")
			.refine((files: FileList | undefined) => {
				if (!files || files.length === 0) return true;
				return files[0].size <= MAX_FILE_SIZE;
			}, "Max file size is 5MB"),

		prompt: z.string(),
	});

type FormValues = z.infer<ReturnType<typeof createUploadSchema>>;

const CreateKnowledgeBase: FC<ModalProps> = ({ open, onClose, onSubmit, initialData }) => {
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [uploading, setUploading] = useState(false);

	// Track file presence
	const [isFilePresent, setIsFilePresent] = useState(!!initialData?.link);
	const [hasExistingFile, setHasExistingFile] = useState(!!initialData?.link);

	// Filename to show (state-based)
	const existingFileName = useMemo(() => getUserFriendlyName(initialData?.link), [initialData?.link]);
	const [fileNameToShow, setFileNameToShow] = useState(existingFileName || "");

	const schema = createUploadSchema(hasExistingFile);

	const {
		register,
		handleSubmit,
		watch,
		reset,
		setError,
		clearErrors,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		mode: "onSubmit",
		defaultValues: {
			prompt: initialData?.prompt ?? "",
		},
	});

	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const { ref: registerFileRef, ...fileRegisterRest } = register("file");

	// Reset on open
	useEffect(() => {
		if (open) {
			reset({
				prompt: initialData?.prompt ?? "",
				file: undefined as any,
			});
			setHasExistingFile(!!initialData?.link);
			setIsFilePresent(!!initialData?.link);
			setFileNameToShow(existingFileName || "");
		}
	}, [open, initialData, reset, existingFileName]);

	// DELETE FILE
	const clearFile = () => {
		if (fileInputRef.current) fileInputRef.current.value = "";

		clearErrors("file");

		reset({
			prompt: watch("prompt"),
			file: undefined as any,
		});

		setHasExistingFile(false);
		setIsFilePresent(false);
		setFileNameToShow(""); // Hide filename
	};

	// SUBMIT
	const onFormSubmit = handleSubmit(async (data) => {
		setUploading(true);
		try {
			const file = data.file?.[0];
			let finalLink = initialData?.link ?? "";

			if (file) {
				const filename = file.name.replace(/\.[^.]+$/, "");
				const ext = file.name.split(".").pop()!;

				const res = await getPresignedUrl({
					filename_frontend: filename,
					extension: ext,
				}).unwrap();

				const { presignedUrl, publicUrl } = res.data;

				await fetch(presignedUrl, {
					method: "PUT",
					headers: { "Content-Type": file.type },
					body: file,
				});

				finalLink = publicUrl;
			}

			onSubmit({
				link: finalLink,
				prompt: data.prompt,
			});
		} catch (err) {
			console.error("Upload error", err);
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
				<Tooltip title="Read Documentation">
					<IconButton onClick={() => window.open("https://docs.google.com/", "_blank")}>
						<DescriptionOutlinedIcon />
					</IconButton>
				</Tooltip>
			</DialogTitle>

			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					<div className="mb-4">
						<label className="field-label">
							{/* Add documents, FAQs, or guides your agent can reference. */}
							Provide as much data in the form of documents, FAQs, or guides your agent can reference to
							answer questions accurately.
						</label>

						{/* UPLOAD */}
						<label className="upload-box">
							<input
								type="file"
								accept=".pdf,application/pdf"
								ref={(el) => {
									registerFileRef(el);
									fileInputRef.current = el;
								}}
								{...fileRegisterRest}
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (!file) return;

									const ext = file.name.split(".").pop()?.toLowerCase();

									if (ext !== "pdf") {
										e.target.value = "";
										clearFile();
										setError("file", { type: "manual", message: "Only PDF files are allowed." });
										return;
									}

									clearErrors("file");
									setIsFilePresent(true);
									setFileNameToShow(file.name);
									fileRegisterRest.onChange(e);
								}}
								disabled={isSubmitting || uploading}
								className="upload-input"
							/>

							<div className="inner-box">
								<span className="ico">
									<img src="/images/icons/upload-file-icon.svg" alt="" className="w-6" />
								</span>
								<span className="tl">Upload Document</span>
								<span className="txt-msg">Drag or upload files (max 5MB)</span>
							</div>
						</label>

						{/* ERRORS */}
						{typeof errors.file?.message === "string" && (
							<p className="text-red-500 text-sm mt-1">{errors.file.message}</p>
						)}

						{/* SHOW FILENAME */}
						{fileNameToShow && (
							<div className="selected-file-list mt-2">
								<span className="file-tl">Uploaded file:</span>
								<div className="file-name">
									{fileNameToShow}
									<button type="button" className="del" onClick={clearFile}>
										<img src="/images/icons/delete-icon-3.svg" alt="" />
									</button>
								</div>
							</div>
						)}
					</div>

					{/* BUTTONS */}
					<div className="flex gap-4 items-center justify-end">
						<button
							type="button"
							className="site-btn border-btn gray v2 md danger"
							onClick={onClose}
							disabled={isSubmitting || uploading}
						>
							Cancel
						</button>

						<button
							type="submit"
							className="site-btn md"
							disabled={isSubmitting || uploading || !isFilePresent}
						>
							{uploading ? "Processing…" : "Save"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default CreateKnowledgeBase;
