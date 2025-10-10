import { Dialog, CircularProgress } from "@mui/material";
import { KeyRound, X, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { performLogout } from "@/store/authHelpers";
import { useUpdatePasswordMutation } from "@/store/api/authApi";

interface ChangePasswordModalProps {
	open: boolean;
	onClose: () => void;
}

// UI-only modal component. Logic (validation + API) resides in parent.
export default function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();

	const [passwordForm, setPasswordForm] = useState({
		currentPassword: "",
		newPassword: "",
		confirmPassword: "",
	});

	const [passwordVisibility, setPasswordVisibility] = useState({
		currentPassword: false,
		newPassword: false,
		confirmPassword: false,
	});

	const [passwordErrors, setPasswordErrors] = useState({
		currentPassword: "",
		newPassword: "",
		confirmPassword: "",
	});

	const togglePasswordVisibility = (field: keyof typeof passwordVisibility) => {
		setPasswordVisibility((prev) => ({
			...prev,
			[field]: !prev[field],
		}));
	};

	const validatePassword = (password: string): string => {
		if (!password) return "Password is required";
		if (password.length < 8) return "Password must be at least 8 characters long";
		if (!/(?=.*[a-z])/.test(password)) return "Password must contain at least one lowercase letter";
		if (!/(?=.*[A-Z])/.test(password)) return "Password must contain at least one uppercase letter";
		if (!/(?=.*\d)/.test(password)) return "Password must contain at least one number";
		if (!/(?=.*[@$!%*?&])/.test(password)) return "Password must contain at least one special character (@$!%*?&)";
		return "";
	};

	const handleSavePassword = async () => {
		// Reset errors
		setPasswordErrors({
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		});

		let hasErrors = false;
		const newErrors = {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		};

		// Validate current password
		if (!passwordForm.currentPassword) {
			newErrors.currentPassword = "Current password is required";
			hasErrors = true;
		}

		// Validate new password
		const newPasswordError = validatePassword(passwordForm.newPassword);
		if (newPasswordError) {
			newErrors.newPassword = newPasswordError;
			hasErrors = true;
		}

		// Validate confirm password
		if (!passwordForm.confirmPassword) {
			newErrors.confirmPassword = "Please confirm your new password";
			hasErrors = true;
		} else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			newErrors.confirmPassword = "Passwords do not match";
			hasErrors = true;
		}

		if (hasErrors) {
			setPasswordErrors(newErrors);
			return;
		}

		try {
			await updatePassword({
				currentPassword: passwordForm.currentPassword,
				newPassword: passwordForm.newPassword,
				confirmPassword: passwordForm.confirmPassword,
			}).unwrap();
			onClose();

			// Invalidate /me API to refetch user data with RTK Query tags
			// dispatch(apiSlice.util.invalidateTags(["User"]));
			await performLogout(dispatch, navigate);
			// toast.success("Password changed successfully!");
		} catch (error: any) {
			// Handle API errors
			if (error?.status === 401) {
				toast.error(`Error: ${error.data.message}`);
			}
		}
	};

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
				<div className="flex items-center justify-between px-6 py-3">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
							<KeyRound className="w-5 h-5 text-red-600 dark:text-red-400" />
						</div>
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Change Password</h2>
					</div>
					<button
						onClick={onClose}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
						aria-label="Close"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</div>
			</div>

			<div className="p-6 bg-white dark:bg-gray-900">
				<div className="space-y-6">
					<div>
						<h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
							<KeyRound className="w-5 h-5" />
							Update Your Password
						</h3>
						<div className="space-y-4">
							{/* Current Password */}
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Current Password
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center">
										<KeyRound className="w-4 h-4 text-gray-400" />
									</div>
									<input
										type={passwordVisibility.currentPassword ? "text" : "password"}
										value={passwordForm.currentPassword}
										onChange={(e) => {
											const value = e.target.value;
											setPasswordForm((prev) => ({ ...prev, currentPassword: value }));
										}}
										placeholder="Enter current password"
										className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.currentPassword ? "border-red-500 dark:border-red-500" : "border-gray-300 dark:border-gray-600"}`}
									/>
									<button
										type="button"
										onClick={() => togglePasswordVisibility("currentPassword")}
										className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
										aria-label="Toggle current password visibility"
									>
										{passwordVisibility.currentPassword ? (
											<Eye className="w-4 h-4" />
										) : (
											<EyeOff className="w-4 h-4" />
										)}
									</button>
								</div>
								{passwordErrors.currentPassword && (
									<p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword}</p>
								)}
							</div>

							{/* New Password */}
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									New Password
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center">
										<KeyRound className="w-4 h-4 text-gray-400" />
									</div>
									<input
										type={passwordVisibility.newPassword ? "text" : "password"}
										value={passwordForm.newPassword}
										onChange={(e) => {
											const value = e.target.value;
											setPasswordForm((prev) => ({ ...prev, newPassword: value }));
										}}
										placeholder="Enter new password"
										className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.newPassword ? "border-red-500 dark:border-red-500" : "border-gray-300 dark:border-gray-600"}`}
									/>
									<button
										type="button"
										onClick={() => togglePasswordVisibility("newPassword")}
										className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
										aria-label="Toggle new password visibility"
									>
										{passwordVisibility.newPassword ? (
											<Eye className="w-4 h-4" />
										) : (
											<EyeOff className="w-4 h-4" />
										)}
									</button>
								</div>
								{passwordErrors.newPassword && (
									<p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
								)}
								<div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
									Password must contain at least 8 characters, including uppercase, lowercase, number,
									and special character (@$!%*?&)
								</div>
							</div>

							{/* Confirm Password */}
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Confirm New Password
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center">
										<KeyRound className="w-4 h-4 text-gray-400" />
									</div>
									<input
										type={passwordVisibility.confirmPassword ? "text" : "password"}
										value={passwordForm.confirmPassword}
										onChange={(e) => {
											const value = e.target.value;
											setPasswordForm((prev) => ({ ...prev, confirmPassword: value }));
										}}
										placeholder="Confirm new password"
										className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.confirmPassword ? "border-red-500 dark:border-red-500" : "border-gray-300 dark:border-gray-600"}`}
									/>
									<button
										type="button"
										onClick={() => togglePasswordVisibility("confirmPassword")}
										className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
										aria-label="Toggle confirm password visibility"
									>
										{passwordVisibility.confirmPassword ? (
											<Eye className="w-4 h-4" />
										) : (
											<EyeOff className="w-4 h-4" />
										)}
									</button>
								</div>
								{passwordErrors.confirmPassword && (
									<p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword}</p>
								)}
							</div>
						</div>
					</div>
				</div>

				<div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
					<button
						onClick={onClose}
						className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
					>
						Cancel
					</button>
					<button
						onClick={handleSavePassword}
						disabled={isUpdatingPassword}
						className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
					>
						{isUpdatingPassword && <CircularProgress size={16} className="text-white" />}
						{isUpdatingPassword ? "Changing..." : "Change Password"}
					</button>
				</div>
			</div>
		</Dialog>
	);
}
