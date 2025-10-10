import { Dialog, CircularProgress } from "@mui/material";
import { KeyRound, X, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";

import { performLogout } from "@/store/authHelpers";
import { useUpdatePasswordMutation } from "@/store/api/authApi";

interface ChangePasswordModalProps {
	open: boolean;
	onClose: () => void;
}

// --- Validation schema (Zod) ---
const PasswordSchema = z
	.object({
		currentPassword: z.string().min(1, "Current password is required"),
		newPassword: z
			.string()
			.min(8, "Password must be at least 8 characters")
			.regex(/(?=.*[a-z])/, "Must contain at least one lowercase letter")
			.regex(/(?=.*[A-Z])/, "Must contain at least one uppercase letter")
			.regex(/(?=.*\\d)/, "Must contain at least one number")
			.regex(/(?=.*[@$!%*?&])/, "Must contain at least one special character (@$!%*?&)"),
		confirmPassword: z.string().min(1, "Please confirm your new password"),
	})
	.refine((v) => v.newPassword === v.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});

type PasswordForm = z.infer<typeof PasswordSchema>;

export default function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();

	const [passwordVisibility, setPasswordVisibility] = useState({
		currentPassword: false,
		newPassword: false,
		confirmPassword: false,
	});

	const togglePasswordVisibility = (field: keyof typeof passwordVisibility) => {
		setPasswordVisibility((prev) => ({ ...prev, [field]: !prev[field] }));
	};

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<PasswordForm>({
		resolver: zodResolver(PasswordSchema),
		mode: "onSubmit",
		reValidateMode: "onChange",
		defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
	});

	const onSubmit: SubmitHandler<PasswordForm> = async (values) => {
		try {
			await updatePassword({
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
				confirmPassword: values.confirmPassword,
			}).unwrap();
			reset();
			onClose();
			await performLogout(dispatch, navigate);
		} catch (err: any) {
			console.log(err);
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
			<div className="bg-white dark:bg-gray-900 w-full max-w-[520px]">
				<div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
					<div className="flex items-center gap-3">
						<KeyRound className="w-5 h-5 text-red-600" />
						<h2 className="text-gray-900 dark:text-white text-lg font-semibold">Change Password</h2>
					</div>
					<button
						onClick={onClose}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</div>

				<form autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
					<div className="p-5 space-y-4">
						{/* Current Password */}
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
								Current Password
							</label>
							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
								<input
									type={passwordVisibility.currentPassword ? "text" : "password"}
									{...register("currentPassword")}
									autoComplete="current-password"
									autoCorrect="off"
									spellCheck={false}
									className={`w-full pl-10 pr-12 py-3 border rounded-lg ${errors.currentPassword ? "border-red-500" : "border-gray-300"} bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("currentPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
								>
									{passwordVisibility.currentPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>
							{errors.currentPassword && (
								<p className="text-red-500 text-xs mt-1">{errors.currentPassword.message}</p>
							)}
						</div>

						{/* New Password */}
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
								New Password
							</label>
							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
								<input
									type={passwordVisibility.newPassword ? "text" : "password"}
									{...register("newPassword")}
									autoComplete="new-password"
									autoCorrect="off"
									spellCheck={false}
									className={`w-full pl-10 pr-12 py-3 border rounded-lg ${errors.newPassword ? "border-red-500" : "border-gray-300"} bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("newPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
								>
									{passwordVisibility.newPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>
							{errors.newPassword && (
								<p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>
							)}
							<div className="mt-2 text-xs text-gray-500">
								Must be 8+ chars & include uppercase, lowercase, number & special (@$!%*?&).
							</div>
						</div>

						{/* Confirm Password */}
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
								Confirm New Password
							</label>
							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
								<input
									type={passwordVisibility.confirmPassword ? "text" : "password"}
									{...register("confirmPassword")}
									autoComplete="new-password"
									autoCorrect="off"
									spellCheck={false}
									className={`w-full pl-10 pr-12 py-3 border rounded-lg ${errors.confirmPassword ? "border-red-500" : "border-gray-300"} bg-white dark:bg-gray-800 text-gray-900 dark:text-white`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("confirmPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
								>
									{passwordVisibility.confirmPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>
							{errors.confirmPassword && (
								<p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
							)}
						</div>
					</div>

					<div className="px-5 pb-5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
							disabled={isSubmitting || isUpdatingPassword}
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isSubmitting || isUpdatingPassword}
							className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
						>
							{isSubmitting || isUpdatingPassword ? (
								<>
									<CircularProgress size={16} />
									<span>Updating…</span>
								</>
							) : (
								<span>Update Password</span>
							)}
						</button>
					</div>
				</form>
			</div>
		</Dialog>
	);
}
