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

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// RHF + ZOD validation
const uploadSchema = z.object({
	file: z
		.any()
		.refine((files: FileList) => files?.length === 1, "File is required")
		.refine((files: FileList) => {
			const file = files[0];
			if (!file) return false;
			const ext = file.name.split(".").pop()?.toLowerCase();
			return ext === "pdf";
		}, "Only PDF files are allowed")
		.refine((files: FileList) => {
			const file = files[0];
			return file && file.size <= MAX_FILE_SIZE;
		}, "Max file size is 5MB"),
	prompt: z.string(),
});

type FormValues = z.infer<typeof uploadSchema>;

const CreateKnowledgeBase: FC<ModalProps> = ({ open, onClose, onSubmit, initialData }) => {
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [uploading, setUploading] = useState(false);

	const {
		register,
		handleSubmit,
		watch,
		reset,
		setError,
		clearErrors,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(uploadSchema),
		mode: "onSubmit",
		defaultValues: {
			prompt: initialData?.prompt ?? "",
		},
	});

	const fileInputRef = useRef<HTMLInputElement | null>(null);

	// Register file input manually
	const { ref: registerFileRef, ...fileRegisterRest } = register("file");

	// Show existing filename from database
	const existingFileName = useMemo(() => getUserFriendlyName(initialData?.link), [initialData?.link]);

	const watchedFiles = watch("file") as unknown as FileList | undefined;
	const selectedFileName = watchedFiles?.[0]?.name || "";
	const displayedFileName = selectedFileName || existingFileName;

	// Reset form when modal opens
	useEffect(() => {
		if (open) {
			reset({
				prompt: initialData?.prompt ?? "",
				file: undefined as unknown as FileList,
			});
		}
	}, [open, initialData, reset]);

	// Remove uploaded file
	const clearFile = () => {
		if (fileInputRef.current) fileInputRef.current.value = "";

		clearErrors("file");

		reset({
			prompt: watch("prompt"),
			file: undefined as unknown as FileList,
		});
	};

	// Submit form
	const onFormSubmit = handleSubmit(async (data) => {
		setUploading(true);
		try {
			const file = data.file[0];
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

				onSubmit({
					link: publicUrl,
					prompt: data.prompt,
				});
			}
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
			<DialogTitle className="flex items-center justify-between">
				<span>Create Knowledge Base</span>
				<Tooltip title="Read Documentation">
					<IconButton onClick={() => window.open("https://docs.google.com/", "_blank")} className="read-btn">
						<DescriptionOutlinedIcon />
					</IconButton>
				</Tooltip>
			</DialogTitle>

			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					<div className="mb-4">
						<label className="field-label">Add documents, FAQs, or guides your agent can reference.</label>

						{/* Upload Box */}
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

										setError("file", {
											type: "manual",
											message: "Only PDF files are allowed.",
										});

										return;
									}

									clearErrors("file");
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

						{/* Error Message */}
						{errors.file?.message && typeof errors.file.message === "string" && (
							<p className="text-red-500 text-sm mt-1">{errors.file.message}</p>
						)}

						{/* Show selected filename */}
						{displayedFileName && (
							<div className="selected-file-list mt-2">
								<span className="file-tl">Uploaded file:</span>
								<div className="file-name">
									{displayedFileName}
									<button type="button" className="del" onClick={clearFile}>
										<img src="/images/icons/delete-icon-3.svg" alt="" />
									</button>
								</div>
							</div>
						)}
					</div>

					{/* Buttons */}
					<div className="flex gap-4 items-center justify-end">
						<button
							type="button"
							className="site-btn border-btn gray v2 md danger"
							onClick={onClose}
							disabled={isSubmitting || uploading}
						>
							Cancel
						</button>

						<button type="submit" className="site-btn md" disabled={isSubmitting || uploading}>
							{uploading ? "Processing…" : "Save"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default CreateKnowledgeBase;

// import { Dialog, DialogTitle, DialogContent, Tooltip, IconButton } from "@mui/material";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useEffect, useMemo, useRef, useState, type FC } from "react";
// import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

// import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
// import { getUserFriendlyName } from "@/helpers/utils";

// // const supportedFileTypes = [".pdf", ".xls", ".xlsx", ".csv", ".doc", ".docx"];
// // const supportedFileTypes = [".pdf"];

// interface ModalResponse {
// 	link: string;
// 	prompt: string;
// }

// interface ModalProps {
// 	open: boolean;
// 	onClose: () => void;
// 	onSubmit: (resp: ModalResponse) => void;
// 	initialData?: { link: string; prompt: string };
// }

// const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// const getExtension = (fileName: string) => {
// 	return fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 1).toLowerCase();
// };

// const uploadSchema = z.object({
// 	file: z
// 		.any()
// 		.refine((files: FileList) => files?.length === 1, "File is required")
// 		// .refine(
// 		// 	(files: FileList) => {
// 		// 		const file = files[0];
// 		// 		if (!file) return false;
// 		// 		const extension = getExtension(file.name);
// 		// 		return supportedFileTypes.includes(extension as any);
// 		// 	},
// 		// 	`Supported file types are: ${supportedFileTypes.join(", ")}`
// 		// )
// 		.refine(
// 		(files: FileList) => {
// 			const file = files[0];
// 			if (!file) return false;

// 			const ext = getExtension(file.name).toLowerCase();
// 			return ext === "pdf";
// 		},
// 		"Only PDF files are allowed"
// 		)
// 		.refine((files: FileList) => {
// 			const file = files[0];
// 			return file && file.size <= MAX_FILE_SIZE;
// 		}, "Max file size is 5MB"),
// 	prompt: z.string(),
// 	// autoClean: z.boolean(),
// 	// type: z.enum(['Person Profile', 'Business Profile']),
// });
// type FormValues = z.infer<typeof uploadSchema>;

// const CreateKnowledgeBase: FC<ModalProps> = ({ open, onClose, onSubmit, initialData }) => {
// 	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
// 	const [uploading, setUploading] = useState(false);
// 	const isEdit = location.pathname.includes("/edit");

// 	const {
// 		register,
// 		handleSubmit,
// 		watch,
// 		reset,
// 		setError,
// 		clearErrors,
// 		formState: { errors, isSubmitting },
// 	} = useForm<FormValues>({
// 		resolver: zodResolver(uploadSchema),
// 		mode: "onSubmit",
// 		defaultValues: {
// 			prompt: initialData?.prompt ?? "",
// 		},
// 	});

// 	const fileInputRef = useRef<HTMLInputElement | null>(null);
// 	const { ref: registerFileRef, ...fileRegisterRest } = register("file");

// 	// Show current/previous file name when the modal opens or on edit/refresh
// 	const existingFileName = useMemo(() => getUserFriendlyName(initialData?.link), [initialData?.link]);

// 	// If user selects a new file, prefer that name; otherwise show existing file name
// 	const watchedFiles = watch("file") as unknown as FileList | undefined;
// 	const selectedFileName = watchedFiles?.[0]?.name || "";
// 	const displayedFileName = selectedFileName || existingFileName;

// 	// When opening/reopening the modal or when initialData changes, reset form,
// 	// and clear the file field so we can display the persisted (existing) name.
// 	useEffect(() => {
// 		if (open) {
// 			reset({
// 				prompt: initialData?.prompt ?? "",
// 				file: undefined as unknown as FileList,
// 			});
// 		}
// 		// eslint-disable-next-line react-hooks/exhaustive-deps
// 	}, [open, initialData?.prompt, initialData?.link]);

// 	const onFormSubmit = handleSubmit(async (data) => {
// 		setUploading(true);
// 		try {
// 			// extract the selected file
// 			const file = data.file[0];
// 			if (file) {
// 				const filename = file.name.replace(/\.[^.]+$/, "");
// 				const ext = file.name.split(".").pop()!;

// 				// 4a. get presigned URL
// 				const res = await getPresignedUrl({ filename_frontend: filename, extension: ext }).unwrap();
// 				const { presignedUrl, publicUrl } = res.data;

// 				// 4b. upload to S3 via PUT
// 				await fetch(presignedUrl, {
// 					method: "PUT",
// 					headers: { "Content-Type": file.type },
// 					body: file,
// 				});

// 				const response: ModalResponse = {
// 					link: publicUrl,
// 					prompt: data.prompt,
// 				};

// 				onSubmit(response);
// 			}
// 		} catch (err) {
// 			console.error("Upload error", err);
// 		} finally {
// 			setUploading(false);
// 		}
// 	});

// 	useEffect(() => {
// 		reset({ prompt: initialData?.prompt ?? "" });
// 	}, [initialData, reset]);

// 	const clearFile = () => {
// 		if (fileInputRef.current) {
// 			fileInputRef.current.value = ""; // clear for re-browse
// 		}

// 		reset({
// 			prompt: initialData?.prompt ?? "",
// 			file: [] as unknown as FileList, // empty → Save auto disabled
// 		});
// 	};

// 	return (
// 		<Dialog
// 			open={open}
// 			onClose={onClose}
// 			PaperProps={{
// 				sx: {
// 					width: "100%",
// 					maxWidth: "1000px",
// 					borderRadius: "10px",
// 				},
// 			}}
// 		>
// 			{/* <DialogTitle>Create Knowledge Base ===</DialogTitle> */}
// 			<DialogTitle className="flex items-center justify-between">
// 				<span>Create Knowledge Base</span>
// 				<Tooltip title="Read Documentation">
// 					<IconButton
// 						edge="end"
// 						aria-label="open documentation"
// 						onClick={() =>
// 							window.open(
// 								"https://docs.google.com/document/d/1sk79kcSSQO1yB6-Xm4olGMFoVWtgY5RXe3utIPRtmtM/edit?tab=t.2nmcc9kfe1bx",
// 								"_blank"
// 							)
// 						}
// 						className="read-btn"
// 					>
// 						<DescriptionOutlinedIcon />
// 					</IconButton>
// 				</Tooltip>
// 			</DialogTitle>
// 			<DialogContent>
// 				<form onSubmit={onFormSubmit} noValidate>
// 					<div className="mb-4">
// 						<label className="field-label">
// 							Add documents, FAQs, or guides your agent can reference to answer questions accurately.
// 						</label>
// 						<label htmlFor="" className="upload-box">
// 							{/* <input
// 								type="file"
// 								// accept=".xls,.xlsx"
// 								accept={supportedFileTypes.join(",")}
// 								{...register("file")}
// 								disabled={isSubmitting || uploading || isEdit}
// 								className="upload-input"
// 							/> */}
// 							{/* <input
// 								type="file"
// 								accept={supportedFileTypes.join(",")}
// 								ref={(el) => {
// 									registerFileRef(el);
// 									fileInputRef.current = el;
// 								}}
// 								{...fileRegisterRest}
// 								disabled={isSubmitting || uploading || isEdit}
// 								className="upload-input"
// 							/> */}

// 							<input
// 								type="file"
// 								accept=".pdf,application/pdf"
// 								ref={(el) => {
// 									registerFileRef(el);
// 									fileInputRef.current = el;
// 								}}
// 								{...fileRegisterRest}
// 								onChange={(e) => {
// 									const file = e.target.files?.[0];
// 									if (!file) return;

// 									const ext = file.name.split(".").pop()?.toLowerCase();

// 									if (ext !== "pdf") {
// 										e.target.value = "";

// 										reset({
// 										prompt: watch("prompt"),
// 										file: undefined as unknown as FileList,
// 										});

// 										setError("file", {
// 										type: "manual",
// 										message: "Only PDF files are allowed.",
// 										});

// 										return;
// 									}

// 									// valid file → remove error
// 									clearErrors("file");

// 									// important: MUST forward to react-hook-form
// 									fileRegisterRest.onChange(e);
// 									}}
// 								disabled={isSubmitting || uploading || isEdit}
// 								className="upload-input"
// 								/>

// 							<div className="inner-box">
// 								<span className="ico">
// 									<img src="/images/icons/upload-file-icon.svg" alt="" className="w-6 h-auto" />
// 								</span>
// 								<span className="tl">Upload Document</span>
// 								<span className="txt-msg">Drag or upload files (max 5 MB)</span>
// 							</div>
// 						</label>
// 						{errors?.file && typeof errors.file.message === "string" && (
// 							<p className="text-red-500 text-sm mt-1">{errors?.file?.message}</p>
// 						)}
// 						{displayedFileName && (
// 							<div className="selected-file-list">
// 								{" "}
// 								<span className="file-tl">Uploaded files:</span>
// 								<div className="file-name">
// 									{displayedFileName}
// 									{!isEdit && (
// 										<button className="del" type="button" onClick={clearFile}>
// 											<img src="/images/icons/delete-icon-3.svg" alt="" />
// 										</button>
// 									)}
// 								</div>{" "}
// 							</div>
// 						)}
// 					</div>

// 					{/* <div className="flex justify-between items-center mb-2">
//                         <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Instruction</label>
//                     </div>
//                     <div className="mb-4">
//                         <textarea
//                             placeholder="Type..."
//                             className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
//                             {...register("prompt")}
//                             disabled={isSubmitting || uploading || isEdit}
//                         ></textarea>
//                         {errors.prompt && <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>}
//                     </div> */}
// 					<div className="flex gap-4 items-center justify-end">
// 						<button
// 							type="button"
// 							className="site-btn border-btn gray v2 md danger"
// 							onClick={onClose}
// 							disabled={isSubmitting || uploading}
// 						>
// 							Cancel
// 						</button>
// 						<button type="submit" className="site-btn md" disabled={isSubmitting || uploading || isEdit}>
// 							{uploading ? "Processing…" : "Save"}
// 						</button>
// 					</div>
// 				</form>
// 			</DialogContent>
// 		</Dialog>
// 	);
// };

// export default CreateKnowledgeBase;
