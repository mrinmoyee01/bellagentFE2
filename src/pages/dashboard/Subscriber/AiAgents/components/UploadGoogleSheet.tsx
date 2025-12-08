import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, type FC } from "react";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import { supportedFileTypes } from "@/types/aiAgentTypes";

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: { s3Url: string; filename: string; prompt: string }) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getExtension = (fileName: string) => fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 1).toLowerCase();

const uploadSchema = z.object({
	file: z
		.any()
		.refine((files: FileList) => files?.length === 1, "File is required")
		.refine(
			(files: FileList) => {
				const file = files[0];
				if (!file) return false;
				const ext = getExtension(file.name);
				return supportedFileTypes.includes(ext as any);
			},
			`Supported file types are: ${supportedFileTypes.join(", ")}`
		)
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
					maxWidth: "598px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>Upload Google Sheet</DialogTitle>
			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					{/* FILE INPUT */}
					<div className="mb-4">
						<label className="flex justify-center items-center min-h-32 rounded-[10px] cursor-pointer border-2 border-brand-600 border-dashed relative w-full">
							<input
								type="file"
								accept={supportedFileTypes.join(",")}
								{...register("file")}
								disabled={isSubmitting || uploading}
								className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
							/>
							<div className="flex flex-col items-center">
								<span className="inline-flex w-11.5 h-11.5 bg-brand-600 rounded-full items-center justify-center">
									<img src="/images/icons/upload-file-icon.svg" alt="" className="w-6" />
								</span>
								<span className="text-sm text-gray-600 font-semibold mt-3">Upload Document</span>
								<span className="text-[9px] text-gray-500 mt-1">(Max up to 5MB)</span>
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
						<textarea
							placeholder="Enter a description..."
							className="w-full h-54 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 resize-none"
							{...register("prompt")}
							disabled={isSubmitting || uploading}
						></textarea>
						{errors.prompt && <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>}
					</div>

					{/* ACTION BUTTONS */}
					<div className="flex gap-4 items-center">
						<button
							type="button"
							className="text-gray-600 font-semibold"
							onClick={onClose}
							disabled={uploading}
						>
							Cancel
						</button>

						<button
							type="submit"
							className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-[8px]"
							disabled={uploading || isSubmitting}
						>
							{uploading ? "Uploading…" : "Next"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default UploadGoogleSheet;
