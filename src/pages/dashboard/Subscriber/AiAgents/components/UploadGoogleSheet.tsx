import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, type FC } from "react";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: { s3Url: string; filename: string; prompt: string }) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const getExtension = (fileName: string) => fileName.split(".").pop()?.toLowerCase() || "";

const supportedExtensions = ["csv", "xls", "xlsx", "txt", "docx", "pdf"];

const uploadSchema = z.object({
	file: z
		.custom<FileList>()
		.refine((files) => files && files.length > 0, "Please select a file to upload.")
		.refine(
			(files) => {
				const file = files?.[0];
				if (!file) return false;
				const ext = getExtension(file.name);
				return supportedExtensions.includes(ext);
			},
			`Invalid file type. Only ${supportedExtensions.join(", ").toUpperCase()} allowed.`
		)
		.refine((files) => {
			const file = files?.[0];
			return file && file.size > 0;
		}, "File is empty.")
		.refine((files) => {
			const file = files?.[0];
			return file && file.size <= MAX_FILE_SIZE;
		}, "File size must be less than 5MB."),

	prompt: z.string().optional(),
	autoClean: z.boolean().optional(),
});

type FormValues = z.infer<typeof uploadSchema>;

const DEFAULT_PROMPT = ``;

const UploadGoogleSheet: FC<ModalProps> = ({ open, onClose, onSubmit }) => {
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [uploading, setUploading] = useState(false);

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		reset,
		formState: { errors, isSubmitting, isValid },
	} = useForm<FormValues>({
		resolver: zodResolver(uploadSchema),
		mode: "onChange", // Validate on change so errors appear immediately
		defaultValues: {
			prompt: DEFAULT_PROMPT,
			autoClean: false,
		},
	});

	const watchedFiles = watch("file");
	const selectedFile = watchedFiles?.[0];
	const selectedFileName = selectedFile?.name || "";
	const autoClean = watch("autoClean");

	useEffect(() => {
		if (open) {
			reset();
		}
	}, [open, reset]);

	useEffect(() => {
		if (autoClean) setValue("prompt", "");
		else setValue("prompt", DEFAULT_PROMPT);
	}, [autoClean, setValue]);

	const onFormSubmit = handleSubmit(async (data) => {
		setUploading(true);

		try {
			const file = data.file[0];
			if (!file) return;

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

			onSubmit({
				s3Url: publicUrl,
				filename: file.name,
				prompt: data.prompt || "",
			});
			onClose();
		} catch (err) {
			console.error("Upload error", err);
		} finally {
			setUploading(false);
		}
	});

	if (!open) return null;

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-center">Upload File</DialogTitle>
			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					{/* FILE INPUT */}
					<div className="mb-4">
						<label className="flex justify-center items-center p-4 min-h-32 rounded-[10px] cursor-pointer border border-gray-300 relative w-full">
							<input
								type="file"
								// accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
								accept="
									.csv,
									.xls,
									.xlsx,
									.txt,
									.docx,
									.pdf,
									text/csv,
									text/plain,
									application/vnd.ms-excel,
									application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
									application/vnd.openxmlformats-officedocument.wordprocessingml.document,
									application/pdf
								"
								// {...register("file")}
								{...register("file", {
									onChange: (e) => {
										const files = e.target.files;
										e.target.files = files; // force update (important)
									},
								})}
								onClick={(e) => {
									(e.target as HTMLInputElement).value = "";
								}}
								disabled={isSubmitting || uploading}
								className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
							/>
							<div className="flex flex-col items-center">
								<span className="inline-flex w-10 h-10 rounded-md border border-gray-300 dark:border-gray-500 items-center justify-center">
									<img
										src="/images/icons/upload-cloud.svg"
										alt=""
										className="w-5 h-auto dark:filter dark:brightness-0 dark:invert dark:opacity-70"
									/>
								</span>
								<span className="text-sm text-gray-600 dark:text-gray-100 mt-3">
									<span className="text-[var(--brand-700)] dark:text-[var(--brand-500)] font-semibold ">
										Click to upload{" "}
									</span>
									or drag and drop
								</span>
								<span className="text-xs text-gray-500 dark:text-gray-300 mt-1">
									Supported: CSV, Excel, TXT, DOCX, PDF (max 5MB)
								</span>
							</div>
						</label>

						{errors.file && <p className="field-error">{errors.file.message as string}</p>}

						{selectedFileName && !errors.file && (
							<div className="selected-file-list">
								<span className="file-tl">Selected file:</span>
								<div className="file-name">{selectedFileName}</div>
							</div>
						)}
					</div>

					{/* PROMPT */}
					<div className="mb-4">
						<label htmlFor="" className="field-label">
							Instructions
						</label>
						<textarea
							id="prompt"
							placeholder="Describe data or specific processing instructions..."
							className="field"
							{...register("prompt")}
							disabled={isSubmitting || uploading}
						></textarea>
						{errors.prompt && <p className="field-error">{errors.prompt.message}</p>}
					</div>
					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
						<button
							type="button"
							className="site-btn border-btn gray v2 md danger"
							onClick={onClose}
							disabled={uploading}
						>
							Cancel
						</button>

						<button type="submit" className="site-btn md" disabled={uploading || isSubmitting || !isValid}>
							{uploading ? (
								<>
									<svg
										className="animate-spin h-4 w-4 text-white"
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
									>
										<circle
											className="opacity-25"
											cx="12"
											cy="12"
											r="10"
											stroke="currentColor"
											strokeWidth="4"
										></circle>
										<path
											className="opacity-75"
											fill="currentColor"
											d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
										></path>
									</svg>
									Uploading...
								</>
							) : (
								"Next"
							)}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default UploadGoogleSheet;
