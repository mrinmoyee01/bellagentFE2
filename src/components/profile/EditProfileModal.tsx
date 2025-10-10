import React, { useRef, useState } from "react";
import { Dialog, CircularProgress } from "@mui/material";
import { User, Edit, X, Camera, Phone } from "lucide-react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useImageUpload from "@/hooks/useImageUpload";
import { useUpdateProfileMutation } from "@/store/api/authApi";
import type { RootState } from "@/store/store";

export interface EditProfileModalProps {
	open: boolean;
	onClose: () => void;
}

export default function EditProfileModal({ open, onClose }: EditProfileModalProps) {
	const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
	const user = useSelector((state: RootState) => state.auth.user);

	const [profileForm, setProfileForm] = useState({
		fullName: "",
		phone: "",
		avatarUrl: "",
	});

	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;
		// Delegate validation + presigned upload to the shared hook
		await uploadImage(file);
		// input value reset so selecting same file again re-triggers onChange
		event.currentTarget.value = "";
	};

	const handleSaveProfile = async () => {
		try {
			const updateData: any = {};

			// Only include changed fields
			if (profileForm.fullName !== (user?.fullName || "")) {
				updateData.fullName = profileForm.fullName;
			}
			if (profileForm.phone !== (user?.phone || "")) {
				updateData.phone = profileForm.phone;
			}
			if (profileForm.avatarUrl !== (user?.avatarUrl || "") && profileForm.avatarUrl) {
				updateData.avatarUrl = profileForm.avatarUrl;
			}

			// Only call API if there are changes
			if (Object.keys(updateData).length > 0) {
				await updateProfile(updateData).unwrap();
				toast.success("Profile updated successfully!");
			}

			onClose();
		} catch (error: any) {
			console.error("Failed to update profile:", error);
			toast.error(error?.message || "Failed to update profile");
		}
	};

	// Image upload via presigned URL (shared implementation)
	const { uploadImage, isUploading } = useImageUpload({
		maxSizeInMB: 5,
		onSuccess: async (publicUrl: string) => {
			// update form & backend profile once S3 upload succeeds
			setProfileForm((prev) => ({ ...prev, avatarUrl: publicUrl }));
			try {
				await updateProfile({ avatarUrl: publicUrl }).unwrap();
			} catch (e: any) {
				console.log(e);
			}
		},
		onError: (msg: string) => {
			toast.error(msg || "Image upload failed");
		},
	});

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				className: "bg-white dark:bg-gray-900",
			}}
		>
			<div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
				<div className="flex items-center justify-between px-6 py-4">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center">
							<Edit className="w-5 h-5 text-brand-600 dark:text-brand-400" />
						</div>
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Profile</h2>
					</div>
					<button
						onClick={onClose}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
						type="button"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</div>
			</div>
			<div className="p-6 bg-white dark:bg-gray-900">
				<div className="space-y-6">
					<div>
						<h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
							<User className="w-5 h-5" />
							Personal Information
						</h3>
						<div className="space-y-4">
							<div className="flex flex-col items-center space-y-4">
								<div className="relative">
									<div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 border-4 border-white dark:border-gray-700 shadow-lg">
										{profileForm.avatarUrl ? (
											<img
												src={profileForm.avatarUrl}
												alt="Profile"
												className="w-full h-full object-cover"
											/>
										) : (
											<div className="w-full h-full flex items-center justify-center text-gray-400">
												<User className="w-8 h-8" />
											</div>
										)}
									</div>
									<button
										type="button"
										onClick={() => fileInputRef.current?.click()}
										className="absolute -bottom-0.5 -right-0.5 w-8 h-8 bg-brand-600 hover:bg-brand-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors cursor-pointer"
									>
										{isUploading ? <CircularProgress size={18} /> : <Camera className="w-4 h-4" />}
									</button>
									<input
										ref={fileInputRef}
										type="file"
										accept="image/*"
										onChange={handleAvatarUpload}
										className="hidden"
									/>
								</div>
								<div className="text-center">
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Click the camera icon to upload a new avatar
									</p>
									<p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
										Max 5MB, JPG, PNG supported
									</p>
								</div>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Full Name
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center">
										<User className="w-4 h-4 text-gray-400" />
									</div>
									<input
										type="text"
										value={profileForm.fullName}
										onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
										placeholder="Enter your full name"
										className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
									/>
								</div>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Phone Number
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center">
										<Phone className="w-4 h-4 text-gray-400" />
									</div>
									<input
										type="text"
										value={profileForm.phone}
										onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
										placeholder="Enter your phone number"
										className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
									/>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
					<button
						onClick={onClose}
						className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
						type="button"
					>
						Cancel
					</button>
					<button
						onClick={handleSaveProfile}
						disabled={isUpdatingProfile}
						className="px-6 py-2 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 cursor-pointer disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
						type="button"
					>
						{isUpdatingProfile && <CircularProgress size={16} className="text-white" />}
						{isUpdatingProfile ? "Saving..." : "Save Changes"}
					</button>
				</div>
			</div>
		</Dialog>
	);
}
