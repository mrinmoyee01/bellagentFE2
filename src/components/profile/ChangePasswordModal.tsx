import React, { useCallback, useMemo, useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Button,
	TextField,
	InputAdornment,
	IconButton,
	CircularProgress,
	Box,
	Typography,
	useTheme,
} from "@mui/material";
import { KeyRound, X, Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";

import { performLogout } from "@/store/authHelpers";
import { useUpdatePasswordMutation } from "@/store/api/authApi";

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
				<TextField
					{...field}
					id={String(name)}
					label={label}
					type={visible ? "text" : "password"}
					fullWidth
					variant="outlined"
					autoComplete={autoComplete}
					error={Boolean(error)}
					helperText={error ?? helperText}
					inputProps={{
						"aria-invalid": Boolean(error),
						// turn off spellcheck/autocorrect for passwords
						autoCorrect: "off",
						spellCheck: false,
					}}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start" sx={{ mr: 1 }}>
								<KeyRound aria-hidden />
							</InputAdornment>
						),
						endAdornment: (
							<InputAdornment position="end">
								<IconButton
									aria-label={visible ? `Hide ${label}` : `Show ${label}`}
									onClick={onToggleVisibility}
									edge="end"
									size="large"
								>
									{visible ? <EyeOff /> : <Eye />}
								</IconButton>
							</InputAdornment>
						),
					}}
				/>
			)}
		/>
	);
}

export default function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const theme = useTheme();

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
			reset();
			onClose();

			// Logout for security (optional but recommended)
			await performLogout(dispatch, navigate);
		} catch (err: any) {
			// Log and show toast error. You can surface server messages to the form if desired.
			console.error("ChangePasswordModal:onSubmit error ->", err);
		}
	};

	// Memoized helper for submit disabled state
	const isBusy = isSubmitting || isUpdatingPassword;

	// Paper styling uses theme so it respects light/dark automatically
	const paperSx = useMemo(
		() => ({
			bgcolor: "background.paper",
			color: "text.primary",
			borderRadius: 2,
			boxShadow: theme.shadows[24],
		}),
		[theme.shadows]
	);

	return (
		<Dialog
			open={open}
			onClose={handleClose}
			aria-labelledby="change-password-title"
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: paperSx,
			}}
		>
			<DialogTitle
				id="change-password-title"
				sx={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 2,
					px: { xs: 2, sm: 3 },
					py: { xs: 1.5, sm: 2 },
					borderBottom: 1,
					borderColor: "divider",
				}}
			>
				<Box display="flex" alignItems="center" gap={1}>
					<KeyRound aria-hidden />
					<Typography component="h2" variant="h6" noWrap>
						Change Password
					</Typography>
				</Box>

				<IconButton onClick={handleClose} aria-label="Close change password dialog" size="large" sx={{ ml: 1 }}>
					<X />
				</IconButton>
			</DialogTitle>

			<DialogContent
				dividers
				sx={{
					px: { xs: 2, sm: 3 },
					py: { xs: 2, sm: 3 },
				}}
			>
				<Box
					component="form"
					id="change-password-form"
					onSubmit={handleSubmit(onSubmit)}
					noValidate
					autoComplete="off"
					sx={{
						display: "grid",
						gap: 2,
						// responsive columns could be added if needed
					}}
				>
					{/* Current Password */}
					<PasswordField
						name="currentPassword"
						label="Current Password"
						control={control}
						error={errors.currentPassword?.message}
						autoComplete="current-password"
						visible={visibility.currentPassword}
						onToggleVisibility={() => toggleVisibility("currentPassword")}
					/>

					{/* New Password */}
					<PasswordField
						name="newPassword"
						label="New Password"
						control={control}
						error={errors.newPassword?.message}
						helperText={
							<Typography variant="caption" component="span">
								Must be 8+ characters and include uppercase, lowercase, a number, and a special
								character (@$!%*?&).
							</Typography>
						}
						autoComplete="new-password"
						visible={visibility.newPassword}
						onToggleVisibility={() => toggleVisibility("newPassword")}
					/>

					{/* Confirm Password */}
					<PasswordField
						name="confirmPassword"
						label="Confirm New Password"
						control={control}
						error={errors.confirmPassword?.message}
						autoComplete="new-password"
						visible={visibility.confirmPassword}
						onToggleVisibility={() => toggleVisibility("confirmPassword")}
					/>
				</Box>
			</DialogContent>

			<DialogActions
				sx={{
					px: { xs: 2, sm: 3 },
					py: { xs: 2, sm: 2 },
					borderTop: 1,
					borderColor: "divider",
				}}
			>
				<Button
					onClick={handleClose}
					disabled={isBusy}
					variant="outlined"
					size="medium"
					sx={{ textTransform: "none" }}
				>
					Cancel
				</Button>

				<Button
					type="submit"
					form="change-password-form"
					variant="contained"
					size="medium"
					disabled={isBusy}
					sx={{ textTransform: "none", ml: 1 }}
				>
					{isBusy ? (
						<Box display="inline-flex" alignItems="center" gap={1}>
							<CircularProgress size={18} thickness={5} color="inherit" />
							<Typography component="span">Updating…</Typography>
						</Box>
					) : (
						"Update Password"
					)}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
