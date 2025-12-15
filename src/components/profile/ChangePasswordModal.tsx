import React, { useCallback, useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	TextField,
	InputAdornment,
	IconButton,
	CircularProgress,
	Box,
	Typography,
} from "@mui/material";
import { X, Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";
// import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";

import { performLogout } from "@/store/authHelpers";
import { useUpdatePasswordMutation } from "@/store/api/authApi";
import { toast } from "react-toastify";

/**
 * Validation schema
 *
 * - Keep strong password rules and confirm password check.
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

interface ChangePasswordModalProps {
	open: boolean;
	onClose: () => void;
}

/**
 * Reusable password field to keep UI consistent and accessible.
 *
 * Props use explicit English names to follow codebase standard.
 */
function PasswordField({
	name,
	label,
	control,
	error,
	helperText,
	autoComplete,
	onToggleVisibility,
	visible,
}: {
	name: keyof PasswordForm;
	label: string;
	control: any; // Controller control type
	error?: string | undefined;
	helperText?: React.ReactNode;
	autoComplete?: string;
	value?: string;
	onToggleVisibility?: () => void;
	visible?: boolean;
}) {
	return (
		<Controller
			name={name as any}
			control={control}
			render={({ field }) => (
				<>
					<label htmlFor="" className="field-label">
						{label}
					</label>
					<TextField
						{...field}
						id={String(name)}
						label=""
						type={visible ? "text" : "password"}
						fullWidth
						variant="outlined"
						autoComplete={autoComplete}
						error={Boolean(error)}
						helperText={error ?? helperText}
						className="field"
						inputProps={{
							"aria-invalid": Boolean(error),
							// turn off spellcheck/autocorrect for passwords
							autoCorrect: "off",
							spellCheck: false,
						}}
						InputProps={{
							// startAdornment: (
							// 	<InputAdornment position="start" sx={{ mr: 1 }}>
							// 		<KeyRound aria-hidden />
							// 	</InputAdornment>
							// ),
							endAdornment: (
								<InputAdornment position="end">
									<IconButton
										aria-label={visible ? `Hide ${label}` : `Show ${label}`}
										onClick={onToggleVisibility}
										edge="end"
										size="large"
									>
										{visible ? (
											<Eye size={18} className="dark:!fill-none dark:stroke-white" />
										) : (
											<EyeOff size={18} className="dark:!fill-none dark:stroke-white" />
										)}
									</IconButton>
								</InputAdornment>
							),
						}}
					/>
				</>
			)}
		/>
	);
}

export default function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
	const dispatch = useDispatch();
	// const navigate = useNavigate();

	// RTK Query mutation
	const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();

	// Password visibility state for each field
	const [visibility, setVisibility] = useState({
		currentPassword: false,
		newPassword: false,
		confirmPassword: false,
	});

	const toggleVisibility = useCallback((key: keyof typeof visibility) => {
		setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
	}, []);

	const {
		control,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<PasswordForm>({
		resolver: zodResolver(PasswordSchema),
		mode: "onBlur",
		reValidateMode: "onChange",
		defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
	});

	const handleClose = useCallback(() => {
		// Clear values and reset visibility on close to prevent leaking sensitive info
		reset();
		setVisibility({ currentPassword: false, newPassword: false, confirmPassword: false });
		onClose();
	}, [onClose, reset]);

	const onSubmit: SubmitHandler<PasswordForm> = async (values) => {
		try {
			await updatePassword({
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
				confirmPassword: values.confirmPassword,
			}).unwrap();

			// Reset & close
			// reset();
			// onClose();

			// Logout for security (optional but recommended)
			await performLogout(dispatch);
		} catch (err: any) {
			// Log and show toast error. You can surface server messages to the form if desired.
			console.error("ChangePasswordModal:onSubmit error ->", err);
			if (err?.status === 401) toast.error(err?.data?.message || "Please try again!.");
		}
	};

	// Memoized helper for submit disabled state
	const isBusy = isSubmitting || isUpdatingPassword;

	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") {
					return;
				}
				handleClose();
			}}
			aria-labelledby="change-password-title"
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "600px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between">
				<div className="flex items-center gap-3 text-lg">
					<span>Change Password</span>
				</div>
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>
			<DialogContent>
				<Box
					component="form"
					id="change-password-form"
					onSubmit={handleSubmit(onSubmit)}
					noValidate
					autoComplete="off"
				>
					{/* Current Password */}
					<div className="flex flex-col mb-4">
						<PasswordField
							name="currentPassword"
							label="Current Password"
							control={control}
							error={errors.currentPassword?.message}
							autoComplete="current-password"
							visible={visibility.currentPassword}
							onToggleVisibility={() => toggleVisibility("currentPassword")}
						/>
					</div>

					{/* New Password */}
					<div className="flex flex-col mb-4">
						<PasswordField
							name="newPassword"
							label="New Password"
							control={control}
							error={errors.newPassword?.message}
							helperText={
								<Typography variant="caption" component="span">
									Password must contain at least 8 characters, including uppercase, lowercase, number,
									and special character (@$!%*?&).
								</Typography>
							}
							autoComplete="new-password"
							visible={visibility.newPassword}
							onToggleVisibility={() => toggleVisibility("newPassword")}
						/>
					</div>

					{/* Confirm Password */}
					<div className="flex flex-col mb-4">
						<PasswordField
							name="confirmPassword"
							label="Confirm New Password"
							control={control}
							error={errors.confirmPassword?.message}
							autoComplete="new-password"
							visible={visibility.confirmPassword}
							onToggleVisibility={() => toggleVisibility("confirmPassword")}
						/>
					</div>
				</Box>
				<div className="flex flex-wrap justify-end gap-3 mt-10">
					<button
						onClick={handleClose}
						disabled={isBusy}
						// variant="outlined"
						// size="medium"
						className="site-btn border-btn gray v2"
					>
						Cancel
					</button>

					<button
						type="submit"
						form="change-password-form"
						// variant="contained"
						// size="medium"
						disabled={isBusy}
						className="site-btn"
					>
						{isBusy ? (
							<Box display="inline-flex" alignItems="center" gap={1}>
								<CircularProgress size={18} thickness={5} color="inherit" />
								<Typography component="span">Updating…</Typography>
							</Box>
						) : (
							"Update Password"
						)}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
