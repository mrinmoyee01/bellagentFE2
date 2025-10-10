import { Dialog, CircularProgress } from "@mui/material";
import { KeyRound, X, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";

import { performLogout } from "@/store/authHelpers";
import { useUpdatePasswordMutation } from "@/store/api/authApi";

interface ChangePasswordModalProps {
	open: boolean;
	onClose: () => void;
}

/**
 * Validation schema
 *
 * - Use proper regex (\\d corrected to \d via regex literal)
 * - Ensure confirm password matches new password
 */
const PasswordSchema = z
	.object({
		currentPassword: z.string().min(1, "Current password is required"),
		newPassword: z
			.string()
			.min(8, "Password must be at least 8 characters")
			.regex(/(?=.*[a-z])/, "Must contain at least one lowercase letter")
			.regex(/(?=.*[A-Z])/, "Must contain at least one uppercase letter")
			.regex(/(?=.*\d)/, "Must contain at least one number")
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

	// RTK query mutation for updating password
	const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();

	// Visibility toggles for password fields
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
		// validate on blur so users see messages after they leave a field, revalidate on change
		mode: "onBlur",
		reValidateMode: "onChange",
		defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
	});

	const onSubmit: SubmitHandler<PasswordForm> = async (values) => {
		try {
			// call API (unwrap to throw on error)
			await updatePassword({
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
				confirmPassword: values.confirmPassword,
			}).unwrap();

			// success feedback
			toast.success("Password updated successfully. Please log in again.");

			// clear form & close modal
			reset();
			onClose();

			// optional: logout user for security
			await performLogout(dispatch, navigate);
		} catch (err: any) {
			// show toast and set local serverError so it appears in modal
			console.error("ChangePasswordModal:onSubmit error ->", err);
		}
	};

	// small helper to render input classes consistently
	const inputBase =
		"w-full pl-10 pr-12 py-3 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-colors";

	const inputBorder = (hasError?: boolean) =>
		hasError
			? "border border-red-500 focus:ring-red-500"
			: "border border-gray-300 dark:border-gray-700 focus:ring-[var(--brand-500)]";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				className: "bg-transparent shadow-2xl rounded-lg overflow-hidden",
				sx: { boxShadow: "0 10px 30px rgba(2,6,23,0.2)" },
			}}
			aria-labelledby="change-password-title"
		>
			<div className="w-full max-w-[520px] mx-auto bg-white dark:bg-gray-900 rounded-lg">
				{/* Header */}
				<div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
					<div className="flex items-center gap-3">
						<KeyRound className="w-5 h-5 text-red-600" aria-hidden />
						<h2 id="change-password-title" className="text-gray-900 dark:text-white text-lg font-semibold">
							Change Password
						</h2>
					</div>

					<button
						onClick={() => {
							onClose();
						}}
						aria-label="Close change password"
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-0"
						type="button"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</div>

				{/* Form */}
				<form autoComplete="off" onSubmit={handleSubmit(onSubmit)} noValidate>
					<div className="p-5 space-y-4">
						{/* Current Password */}
						<div>
							<label
								htmlFor="currentPassword"
								className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
							>
								Current Password
							</label>

							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" aria-hidden />
								<input
									id="currentPassword"
									{...register("currentPassword")}
									name="currentPassword"
									type={passwordVisibility.currentPassword ? "text" : "password"}
									autoComplete="current-password"
									autoCorrect="off"
									spellCheck={false}
									aria-invalid={!!errors.currentPassword}
									aria-describedby={errors.currentPassword ? "currentPassword-error" : undefined}
									className={`${inputBase} ${inputBorder(!!errors.currentPassword)}`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("currentPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
									aria-label={
										passwordVisibility.currentPassword
											? "Hide current password"
											: "Show current password"
									}
								>
									{passwordVisibility.currentPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>

							{errors.currentPassword && (
								<p id="currentPassword-error" className="text-red-500 text-xs mt-1">
									{errors.currentPassword.message}
								</p>
							)}
						</div>

						{/* New Password */}
						<div>
							<label
								htmlFor="newPassword"
								className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
							>
								New Password
							</label>

							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" aria-hidden />
								<input
									id="newPassword"
									{...register("newPassword")}
									name="newPassword"
									type={passwordVisibility.newPassword ? "text" : "password"}
									autoComplete="new-password"
									autoCorrect="off"
									spellCheck={false}
									aria-invalid={!!errors.newPassword}
									aria-describedby={errors.newPassword ? "newPassword-error" : "password-helptext"}
									className={`${inputBase} ${inputBorder(!!errors.newPassword)}`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("newPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
									aria-label={
										passwordVisibility.newPassword ? "Hide new password" : "Show new password"
									}
								>
									{passwordVisibility.newPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>

							{errors.newPassword ? (
								<p id="newPassword-error" className="text-red-500 text-xs mt-1">
									{errors.newPassword.message}
								</p>
							) : (
								<div id="password-helptext" className="mt-2 text-xs text-gray-500 dark:text-gray-400">
									Must be 8+ characters and include uppercase, lowercase, a number, and a special
									character (@$!%*?&).
								</div>
							)}
						</div>

						{/* Confirm Password */}
						<div>
							<label
								htmlFor="confirmPassword"
								className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
							>
								Confirm New Password
							</label>

							<div className="relative">
								<KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" aria-hidden />
								<input
									id="confirmPassword"
									{...register("confirmPassword")}
									name="confirmPassword"
									type={passwordVisibility.confirmPassword ? "text" : "password"}
									autoComplete="new-password"
									autoCorrect="off"
									spellCheck={false}
									aria-invalid={!!errors.confirmPassword}
									aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
									className={`${inputBase} ${inputBorder(!!errors.confirmPassword)}`}
								/>
								<button
									type="button"
									onClick={() => togglePasswordVisibility("confirmPassword")}
									className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
									aria-label={
										passwordVisibility.confirmPassword
											? "Hide confirm password"
											: "Show confirm password"
									}
								>
									{passwordVisibility.confirmPassword ? (
										<EyeOff className="w-5 h-5" />
									) : (
										<Eye className="w-5 h-5" />
									)}
								</button>
							</div>

							{errors.confirmPassword && (
								<p id="confirmPassword-error" className="text-red-500 text-xs mt-1">
									{errors.confirmPassword.message}
								</p>
							)}
						</div>
					</div>

					{/* Actions */}
					<div className="px-5 pb-5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
						<button
							type="button"
							onClick={() => {
								onClose();
							}}
							className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2"
							disabled={isSubmitting || isUpdatingPassword}
						>
							Cancel
						</button>

						<button
							type="submit"
							disabled={isSubmitting || isUpdatingPassword}
							className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 focus:outline-none focus:ring-2"
						>
							{isSubmitting || isUpdatingPassword ? (
								<>
									<CircularProgress size={16} thickness={5} sx={{ color: "white" }} />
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
