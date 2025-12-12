// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { Dialog, CircularProgress, DialogTitle, DialogContent } from "@mui/material";
// import { User, X, Phone } from "lucide-react";
// import { toast } from "react-toastify";
// import { useSelector } from "react-redux";
// import { z } from "zod";
// import { useForm, type SubmitHandler } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";

// import { useImageUpload } from "@/hooks/useImageUpload";
// import { useUpdateProfileMutation } from "@/store/api/authApi";
// import type { RootState } from "@/store/store";

// export interface EditProfileModalProps {
// 	open: boolean;
// 	onClose: () => void;
// }

// export default function EditProfileModal({ open, onClose }: EditProfileModalProps) {
// 	const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
// 	const user = useSelector((state: RootState) => state.auth.user);

// 	// ---------- Validation schema (no transforms here; just validation) ----------
// 	const profileSchema = useMemo(
// 		() =>
// 			z
// 				.object({
// 					fullName: z
// 						.string()
// 						.min(2, "Full name must be at least 2 characters")
// 						.max(80, "Full name is too long"),
// 					phone: z
// 						.string()
// 						.optional()
// 						.refine((v) => {
// 							if (!v) return true;
// 							// sanitize lightly here for validation: allow + and digits, 7-15 digits
// 							const cleaned = v.trim().replace(/[^\d+]/g, "");
// 							return /^\+?\d{7,15}$/.test(cleaned);
// 						}, "Enter a valid phone number"),
// 					// avatarUrl is optional here; we will set after upload
// 					avatarUrl: z.string().optional(),
// 				})
// 				.strict(),
// 		[]
// 	);

// 	type ProfileForm = z.infer<typeof profileSchema>;

// 	const {
// 		register,
// 		handleSubmit,
// 		formState: { errors, isSubmitting },
// 		reset,
// 		setValue,
// 	} = useForm<ProfileForm>({
// 		resolver: zodResolver(profileSchema),
// 		defaultValues: {
// 			fullName: user?.fullName ?? "",
// 			phone: user?.phone ?? "",
// 			avatarUrl: user?.avatarUrl ?? "",
// 		},
// 	});

// 	const fileInputRef = useRef<HTMLInputElement | null>(null);
// 	const [selectedFile, setSelectedFile] = useState<File | null>(null);
// 	const [previewUrl, setPreviewUrl] = useState<string>("");

// 	const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
// 	const MAX_SIZE_MB = 5;

// 	// ---------- Pick file handler: only local preview, no upload ----------
// 	const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
// 		const file = e.target.files?.[0] ?? null;
// 		// clear input to allow selecting same file again if needed
// 		e.currentTarget.value = "";

// 		if (!file) return;

// 		if (!ACCEPTED_TYPES.includes(file.type)) {
// 			toast.error("Please select a valid image (jpg, jpeg, png, webp, gif)");
// 			return;
// 		}
// 		if (file.size > MAX_SIZE_MB * 1024 * 1024) {
// 			toast.error(`File size must be < ${MAX_SIZE_MB}MB`);
// 			return;
// 		}

// 		// revoke previous preview if present
// 		if (previewUrl) {
// 			try {
// 				URL.revokeObjectURL(previewUrl);
// 			} catch {
// 				/* ignore */
// 			}
// 		}

// 		// create local preview
// 		const url = URL.createObjectURL(file);
// 		setSelectedFile(file);
// 		setPreviewUrl(url);
// 		// clear previous avatarUrl form value, we'll set actual URL after upload on submit
// 		setValue("avatarUrl", "");
// 	};

// 	useEffect(() => {
// 		// initialize defaults when modal opens
// 		if (open) {
// 			reset({
// 				fullName: user?.fullName ?? "",
// 				phone: user?.phone ?? "",
// 				avatarUrl: user?.avatarUrl ?? "",
// 			});
// 			setSelectedFile(null);
// 			// revoke previous preview and clear
// 			if (previewUrl) {
// 				try {
// 					URL.revokeObjectURL(previewUrl);
// 				} catch {
// 					/* ignore */
// 				}
// 			}
// 			setPreviewUrl("");
// 		}

// 		// cleanup on unmount
// 		return () => {
// 			if (previewUrl) {
// 				try {
// 					URL.revokeObjectURL(previewUrl);
// 				} catch {
// 					/* ignore */
// 				}
// 			}
// 		};
// 		// eslint-disable-next-line react-hooks/exhaustive-deps
// 	}, [open]);

// 	// Image upload hook (we call only on submit)
// 	const { uploadImage, isUploading } = useImageUpload({
// 		maxSizeInMB: MAX_SIZE_MB,
// 		onError: (msg) => toast.error(msg || "Image upload failed"),
// 	});

// 	// ---------- Submit handler ----------
// 	const onSubmit: SubmitHandler<ProfileForm> = async (raw) => {
// 		try {
// 			// 1) Sanitize values here (do not rely on transform in schema to avoid ZodEffects typing issues)
// 			const sanitizedFullName = raw.fullName.trim().replace(/\s+/g, " ");
// 			const sanitizedPhone = raw.phone ? raw.phone.trim().replace(/[^\d+]/g, "") : "";
// 			// avatarUrl will be set after upload if selectedFile present
// 			let avatarUrl = raw.avatarUrl ?? "";

// 			// 2) Optional avatar upload (only if a new file picked)
// 			if (selectedFile) {
// 				const uploaded = await uploadImage(selectedFile);
// 				if (!uploaded) throw new Error("Image upload failed");
// 				avatarUrl = uploaded;
// 			}

// 			// 3) Prepare minimal payload: only changed fields
// 			const payload: Record<string, string> = {};
// 			const current = {
// 				fullName: (user?.fullName ?? "").trim().replace(/\s+/g, " "),
// 				phone: (user?.phone ?? "").trim(),
// 				avatarUrl: user?.avatarUrl ?? "",
// 			};
// 			const next = {
// 				fullName: sanitizedFullName,
// 				phone: sanitizedPhone,
// 				avatarUrl,
// 			};

// 			if (next.fullName && next.fullName !== current.fullName) payload.fullName = next.fullName;
// 			if (next.phone !== current.phone) payload.phone = next.phone;
// 			if (next.avatarUrl && next.avatarUrl !== current.avatarUrl) payload.avatarUrl = next.avatarUrl;

// 			if (Object.keys(payload).length === 0) {
// 				toast.info("No changes to update.");
// 				onClose();
// 				return;
// 			}

// 			await updateProfile(payload).unwrap();
// 			onClose();
// 		} catch (err: any) {
// 			console.error("Failed to update profile:", err);
// 		}
// 	};

// 	return (
// 		<Dialog
// 			open={open}
// 			onClose={onClose}
// 			maxWidth="sm"
// 			fullWidth
// 			PaperProps={{
// 				sx: {
// 					width: "100%",
// 					maxWidth: "600px",
// 					borderRadius: "10px",
// 				},
// 			}}
// 		>
// 			<DialogTitle className="flex items-center justify-between">
// 				<div className="flex items-center gap-3">
// 					<span>Edit Profile</span>
// 				</div>
// 				<button
// 					onClick={onClose}
// 					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
// 				>
// 					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
// 				</button>
// 			</DialogTitle>
// 			<DialogContent dividers className="!p-0">
// 				<form onSubmit={handleSubmit(onSubmit)}>
// 					<div className="px-6 py-5 space-y-6">
// 						{/* Avatar picker with preview */}
// 						<div>
// 							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
// 								Profile picture
// 							</label>
// 							<div className="flex items-center gap-4">
// 								<div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
// 									{previewUrl ? (
// 										// local preview (object URL)
// 										<img
// 											src={previewUrl}
// 											alt="Profile picture" // meaningful alt instead of 'preview'
// 											className="w-full h-full object-cover"
// 										/>
// 									) : user?.avatarUrl ? (
// 										<img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
// 									) : (
// 										<User className="text-gray-400" />
// 									)}
// 								</div>

// 								<div className="flex items-center gap-3">
// 									<input
// 										ref={fileInputRef}
// 										type="file"
// 										accept="image/*"
// 										onChange={onPickFile}
// 										className="hidden"
// 									/>
// 									<button
// 										type="button"
// 										onClick={() => fileInputRef.current?.click()}
// 										disabled={isUploading || isSubmitting}
// 										className="px-3 py-2 border rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
// 									>
// 										{isUploading ? "Uploading..." : "Choose image"}
// 									</button>

// 									{previewUrl && (
// 										<button
// 											type="button"
// 											onClick={() => {
// 												if (previewUrl) {
// 													try {
// 														URL.revokeObjectURL(previewUrl);
// 													} catch {
// 														/* ignore */
// 													}
// 												}
// 												setPreviewUrl("");
// 												setSelectedFile(null);
// 												// restore avatarUrl form field to existing user avatar (if any)
// 												setValue("avatarUrl", user?.avatarUrl ?? "");
// 											}}
// 											className="px-3 py-2 border rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
// 										>
// 											Remove
// 										</button>
// 									)}
// 								</div>
// 							</div>
// 							<p className="mt-2 text-xs text-gray-500 dark:text-gray-300">
// 								Max {MAX_SIZE_MB}MB — jpg, jpeg, png, webp, gif
// 							</p>
// 						</div>

// 						{/* Full name */}
// 						<div>
// 							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
// 								Full name
// 							</label>
// 							<input
// 								type="text"
// 								placeholder="Your full name"
// 								{...register("fullName")}
// 								className={`w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
// 									errors.fullName ? "border-red-500" : "border-gray-300 dark:border-gray-600"
// 								}`}
// 							/>
// 							{errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
// 						</div>

// 						{/* Phone */}
// 						<div>
// 							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
// 								Phone
// 							</label>
// 							<div className="relative">
// 								<input
// 									type="tel"
// 									placeholder="+91XXXXXXXXXX"
// 									{...register("phone")}
// 									className={`w-full h-11 pl-9 pr-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
// 										errors.phone ? "border-red-500" : "border-gray-300 dark:border-gray-600"
// 									}`}
// 								/>
// 								<Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
// 							</div>
// 							{errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
// 						</div>
// 					</div>

// 					<div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
// 						<button
// 							type="button"
// 							onClick={onClose}
// 							className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
// 						>
// 							Cancel
// 						</button>
// 						<button
// 							type="submit"
// 							disabled={isSubmitting || isUpdatingProfile || isUploading}
// 							className="px-6 py-2 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
// 						>
// 							{(isSubmitting || isUpdatingProfile) && (
// 								<CircularProgress size={16} className="text-white" />
// 							)}
// 							{isSubmitting || isUpdatingProfile ? "Saving..." : "Save changes"}
// 						</button>
// 					</div>
// 				</form>
// 			</DialogContent>
// 		</Dialog>
// 	);
// }

import { useEffect, useMemo } from "react";
import { Dialog, CircularProgress, DialogTitle, DialogContent } from "@mui/material";
import { X, Phone } from "lucide-react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { z } from "zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useUpdateProfileMutation } from "@/store/api/authApi";
import type { RootState } from "@/store/store";

export interface EditProfileModalProps {
	open: boolean;
	onClose: () => void;
}

export default function EditProfileModal({ open, onClose }: EditProfileModalProps) {
	const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
	const user = useSelector((state: RootState) => state.auth.user);

	// ---------- Validation Schema ----------
	const profileSchema = useMemo(
		() =>
			z.object({
				fullName: z.string().min(2, "Full name must be at least 2 characters").max(80, "Full name is too long"),
				phone: z
					.string()
					.optional()
					.refine((v) => {
						if (!v) return true;
						const cleaned = v.trim().replace(/[^\d+]/g, "");
						return /^\+?\d{7,15}$/.test(cleaned);
					}, "Enter a valid phone number"),
			}),
		[]
	);

	type ProfileForm = z.infer<typeof profileSchema>;

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
		reset,
	} = useForm<ProfileForm>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			fullName: user?.fullName ?? "",
			phone: user?.phone ?? "",
		},
	});

	useEffect(() => {
		if (open) {
			reset({
				fullName: user?.fullName ?? "",
				phone: user?.phone ?? "",
			});
		}
	}, [open]);

	// ---------- Submit ----------
	const onSubmit: SubmitHandler<ProfileForm> = async (raw) => {
		try {
			const sanitizedFullName = raw.fullName.trim().replace(/\s+/g, " ");
			const sanitizedPhone = raw.phone ? raw.phone.trim().replace(/[^\d+]/g, "") : "";

			const current = {
				fullName: (user?.fullName ?? "").trim().replace(/\s+/g, " "),
				phone: (user?.phone ?? "").trim(),
			};

			const payload: Record<string, string> = {};

			if (sanitizedFullName !== current.fullName) payload.fullName = sanitizedFullName;
			if (sanitizedPhone !== current.phone) payload.phone = sanitizedPhone;

			if (Object.keys(payload).length === 0) {
				toast.info("No changes to update.");
				onClose();
				return;
			}

			await updateProfile(payload).unwrap();
			onClose();
		} catch (err) {
			console.error("Failed to update profile:", err);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: { width: "100%", maxWidth: "600px", borderRadius: "10px" },
			}}
		>
			<DialogTitle className="flex items-center justify-between">
				<span>Edit Profile</span>
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent dividers className="!p-0">
				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="px-6 py-5 space-y-6">
						{/* Full Name */}
						<div>
							<label className="text-sm font-medium mb-1 block">Full name</label>
							<input
								type="text"
								placeholder="Your full name"
								{...register("fullName")}
								className={`wh-input ${errors.fullName ? "border-red-500" : ""}`}
							/>
							{errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
						</div>

						{/* Phone */}
						<div>
							<label className="text-sm font-medium mb-1 block">Phone</label>
							<div className="relative">
								<input
									type="tel"
									placeholder="+91XXXXXXXXXX"
									{...register("phone")}
									className={`wh-input pl-9 ${errors.phone ? "border-red-500" : ""}`}
								/>
								<Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
							</div>
							{errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
						</div>
					</div>

					<div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
						<button
							type="button"
							onClick={onClose}
							className="px-6 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
						>
							Cancel
						</button>

						<button
							type="submit"
							disabled={isSubmitting || isUpdatingProfile}
							className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-60 flex items-center gap-2"
						>
							{(isSubmitting || isUpdatingProfile) && (
								<CircularProgress size={16} className="text-white" />
							)}
							{isSubmitting || isUpdatingProfile ? "Saving..." : "Save changes"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
