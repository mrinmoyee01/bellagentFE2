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

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getExtension = (fileName: string) => fileName.split(".").pop()?.toLowerCase() || "";

const supportedExtensions = ["csv", "xls", "xlsx"];

const uploadSchema = z.object({
	file: z
		.any()
		.refine((files: FileList) => files?.length === 1, "File is required")
		.refine(
			(files: FileList) => {
				const file = files[0];
				if (!file) return false;
				const ext = getExtension(file.name);
				return supportedExtensions.includes(ext);
			},
			`Supported file types are: ${supportedExtensions.join(", ").toUpperCase()}`
		)
		.refine((files: FileList) => {
			const file = files[0];
			if (!file) return false;
			// Optional: Check MIME type if available and reliable
			// return supportedMimeTypes.includes(file.type);
			return true;
		}, "Invalid file format. Please upload a CSV or Excel file.")
		.refine((files: FileList) => {
			const file = files[0];
			return file && file.size <= MAX_FILE_SIZE;
		}, "Max file size is 5MB"),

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
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(uploadSchema),
		mode: "onSubmit",
		defaultValues: {
			prompt: DEFAULT_PROMPT,
			autoClean: false,
		},
	});

	const watchedFiles = watch("file");
	const selectedFileName = watchedFiles?.length ? watchedFiles[0].name : "";
	const autoClean = watch("autoClean");

	useEffect(() => {
		if (autoClean) setValue("prompt", "");
		else setValue("prompt", DEFAULT_PROMPT);
	}, [autoClean]);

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

			// 🚀 Return to parent: S3 link + filename + prompt
			onSubmit({
				s3Url: publicUrl,
				filename: file.name,
				prompt: data.prompt || "",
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
								accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
								{...register("file")}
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
									Supported: CSV or Excel (max 5MB)
								</span>
							</div>
						</label>

						{errors.file && <p className="text-red-500 text-sm mt-1">{errors.file.message as string}</p>}

						{selectedFileName && (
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
							placeholder="Enter a description..."
							className="field"
							{...register("prompt")}
							disabled={isSubmitting || uploading}
						></textarea>
						{errors.prompt && <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>}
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

						<button type="submit" className="site-btn md" disabled={uploading || isSubmitting}>
							{uploading ? "Uploading…" : "Next"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default UploadGoogleSheet;
