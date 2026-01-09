import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";

import { useCompleteInviteMutation } from "@/store/api/userApi";
import { setUser } from "@/store/slices/authSlice";
import { supabase } from "@/libs/supabaseClient";
import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { CustomInput } from "@/components";

// Zod schema for password validation
const inviteSchema = z
	.object({
		password: z.preprocess(
			(val) => (typeof val === "string" ? val : val),
			z
				.string()
				.min(1, "Password is required")
				.min(8, "Password must be at least 8 characters")
				.regex(
					/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
					"Password must contain a lowercase letter, an uppercase letter, a number, and a special character"
				)
		),
		confirmPassword: z.string().min(1, "Confirm Password is required"),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

type InviteFormData = z.infer<typeof inviteSchema>;

const AcceptInvitePage: React.FC = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [isValidSession, setIsValidSession] = useState<boolean | null>(null);
	const [sessionError, setSessionError] = useState<string | null>(null);
	const [generalError, setGeneralError] = useState<string | null>(null);
	const [accessToken, setAccessToken] = useState<string | null>(null);

	const [completeInvite, { isLoading: isCompleting }] = useCompleteInviteMutation();

	const {
		register,
		handleSubmit,
		formState: { errors, isValid, isSubmitting },
	} = useForm<InviteFormData>({
		resolver: zodResolver(inviteSchema) as Resolver<InviteFormData>,
		mode: "onChange",
	});

	// Check for a valid session on mount
	useEffect(() => {
		const checkSession = async () => {
			try {
				const {
					data: { session },
					error,
				} = await supabase.auth.getSession();

				if (error || !session) {
					console.error("Session check error:", error);
					setIsValidSession(false);
					setSessionError("Invite link is invalid or expired.");
					return;
				}

				setIsValidSession(true);
				setAccessToken(session.access_token);
				// Do NOT dispatch to redux yet to prevent premature /me calls
			} catch (err) {
				console.error("Unexpected session check error:", err);
				setIsValidSession(false);
				setSessionError("An unexpected error occurred validation the invite.");
			}
		};

		checkSession();
	}, [dispatch]);

	const onSubmit: SubmitHandler<InviteFormData> = async (data) => {
		setGeneralError(null);
		try {
			// 1. Update password in Supabase
			const { error: updateError } = await supabase.auth.updateUser({
				password: data.password,
			});

			if (updateError) {
				setGeneralError(updateError.message);
				return;
			}

			// 2. Call backend to complete invite (fetching token from local state)
			const tokenToUse = accessToken || (await supabase.auth.getSession()).data.session?.access_token;
			if (!tokenToUse) throw new Error("Session expired. Please refresh.");

			await completeInvite({ token: tokenToUse }).unwrap();

			// 3. NOW dispatch to Redux and store in LS to activate the session
			// The backend has ostensibly marked the user complete, so /me should be clean now.

			// Get fresh user data (optional, or just set token and let AuthMiddleware fetch me)
			const {
				data: { user },
			} = await supabase.auth.getUser();

			dispatch(setUser({ user: user as any, token: tokenToUse })); // Cast might be needed if types mismatch slightly, but generally compatible
			localStorage.setItem("bellagent_token", tokenToUse);
			if (user) localStorage.setItem("bellagent_user", JSON.stringify(user));

			// 4. Redirect to Dashboard (AuthMiddleware would do this, but explicit is good)
			navigate(pagePaths.dashboard.root, { replace: true });
		} catch (err: any) {
			console.error("Invite completion failed:", err);
			setGeneralError(err?.message || "Failed to complete account setup. Please try again.");
		}
	};

	if (isValidSession === null) {
		return (
			<div className="min-h-screen flex flex-col items-center justify-center bg-[url('/images/log-bg.svg')] dark:bg-[url('/images/dark-log-bg.svg')] bg-no-repeat bg-top bg-center">
				<div className="inline-flex w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
			</div>
		);
	}

	if (!isValidSession) {
		return (
			<div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[url('/images/log-bg.svg')] dark:bg-[url('/images/dark-log-bg.svg')] bg-no-repeat bg-top bg-center">
				<ThemeSwitcher2 className="fixed top-2 md:top-4 right-2 md:right-4" />
				<div className="w-full max-w-md bg-white dark:bg-neutral-800 p-8 rounded-xl shadow-lg text-center border border-gray-200 dark:border-neutral-700">
					<div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
						<img src="/images/icons/cross-icon-2.svg" alt="Error" className="filter invert opacity-60" />
					</div>
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Invalid Invite</h1>
					<p className="text-gray-600 dark:text-gray-300 mb-6">{sessionError}</p>
					<Link
						to={pagePaths.auth.login}
						className="inline-flex items-center justify-center w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
					>
						Back to Login
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen flex flex-col items-center justify-center p-4 pt-15 bg-[url('/images/log-bg.svg')] dark:bg-[url('/images/dark-log-bg.svg')] bg-no-repeat bg-top bg-center">
			<ThemeSwitcher2 className="fixed top-2 md:top-4 right-2 md:right-4" />
			<div className="w-full max-w-96 space-y-8">
				<div className="text-center">
					<a className="inline-flex items-center space-x-2" href="/">
						<img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
						<img
							src="/images/bellagent-white-logo.svg"
							alt=""
							className="max-w-[140px] hidden dark:block"
						/>
					</a>

					<h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center">
						Accept Invitation
					</h2>
					<p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">
						Set your password to create your account.
					</p>
				</div>

				{generalError && (
					<div className="p-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
						<p className="text-sm text-red-600 dark:text-red-400 text-center font-medium">{generalError}</p>
					</div>
				)}

				<div className="w-full">
					<form className="mb-4 space-y-4" onSubmit={handleSubmit(onSubmit)}>
						<CustomInput
							{...register("password")}
							label="New Password"
							type="password"
							errMsg={errors.password?.message}
							required
						/>

						<CustomInput
							{...register("confirmPassword")}
							label="Confirm Password"
							type="password"
							errMsg={errors.confirmPassword?.message}
							required
						/>

						<button
							type="submit"
							className="inline-flex items-center justify-center w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none disabled:opacity-70 disabled:cursor-not-allowed"
							disabled={!isValid || isSubmitting || isCompleting}
						>
							{(isSubmitting || isCompleting) && (
								<div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
							)}
							{isSubmitting || isCompleting ? "Creating Account..." : "Create Account"}
						</button>
					</form>
				</div>
				<p className="text-center text-sm text-gray-500 dark:text-gray-400">
					Already have an account?{" "}
					<Link
						to={pagePaths.auth.login}
						className="text-brand-600 hover:text-brand-500 font-semibold hover:underline"
					>
						Log in
					</Link>
				</p>
			</div>
		</div>
	);
};

export default AcceptInvitePage;
