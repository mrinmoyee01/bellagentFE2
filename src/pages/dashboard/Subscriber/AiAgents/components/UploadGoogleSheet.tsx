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

const supportedExtensions = ["csv", "xls", "xlsx"];

const uploadSchema = z.object({
	file: z
		.custom<FileList>()
		.refine((files) => files?.length === 1, "Please select a file to upload.")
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
					maxWidth: "600px",
					borderRadius: "12px",
					padding: "10px",
				},
			}}
		>
			<DialogTitle className="!text-center !font-bold !text-xl !mt-2">Upload File</DialogTitle>
			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate className="flex flex-col gap-5">
					{/* FILE INPUT */}
					<div className="w-full">
						<label
							className={`flex flex-col justify-center items-center p-6 min-h-[160px] rounded-xl cursor-pointer border-2 border-dashed relative w-full transition-colors 
                            ${
								errors.file
									? "border-red-300 bg-red-50 dark:bg-red-900/10"
									: "border-gray-300 hover:border-blue-400 dark:border-gray-600 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-800/50"
							}
                            `}
						>
							<input
								type="file"
								accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
								{...register("file")}
								disabled={isSubmitting || uploading}
								className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
							/>
							<div className="flex flex-col items-center text-center pointer-events-none">
								<span className="inline-flex w-12 h-12 rounded-full bg-white dark:bg-gray-700 shadow-sm items-center justify-center mb-3">
									<img
										src="/images/icons/upload-cloud.svg"
										alt=""
										className="w-6 h-auto dark:filter dark:brightness-0 dark:invert opacity-70"
									/>
								</span>

								{!selectedFileName ? (
									<>
										<span className="text-sm text-gray-700 dark:text-gray-200 font-medium">
											<span className="text-blue-600 dark:text-blue-400">Click to upload</span> or
											drag and drop
										</span>
										<span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
											Supported: CSV or Excel (max 5MB)
										</span>
									</>
								) : (
									<div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium px-3 py-1 bg-green-50 dark:bg-green-900/20 rounded-lg">
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth="2"
												d="M5 13l4 4L19 7"
											></path>
										</svg>
										{selectedFileName}
									</div>
								)}
							</div>
						</label>

						{errors.file && (
							<p className="text-red-500 text-sm mt-2 text-center font-medium animate-pulse">
								{errors.file.message as string}
							</p>
						)}
					</div>

					{/* PROMPT */}
					<div>
						<label
							htmlFor="prompt"
							className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5"
						>
							Instructions (Optional)
						</label>
						<textarea
							id="prompt"
							placeholder="Describe data or specific processing instructions..."
							className="w-full min-h-[100px] p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow text-sm resize-y"
							{...register("prompt")}
							disabled={isSubmitting || uploading}
						></textarea>
						{errors.prompt && <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>}
					</div>

					<div className="flex gap-3 items-center justify-end mt-2">
						<button
							type="button"
							className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
							onClick={onClose}
							disabled={uploading}
						>
							Cancel
						</button>

						<button
							type="submit"
							className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium shadow-sm hover:bg-blue-700 focus:ring-4 focus:ring-blue-500/20 transition-all disabled:opacity-70 disabled:cursor-wait flex items-center gap-2"
							disabled={uploading || isSubmitting}
						>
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
