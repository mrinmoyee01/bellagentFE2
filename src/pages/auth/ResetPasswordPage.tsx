import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useEffect, useState } from "react";

import { useResetPasswordMutation } from "@/store/api/authApi";
import { CustomInput } from "@/components";
import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

const resetPasswordSchema = z
	.object({
		password: z
			.string()
			.min(8, "Password must be at least 8 characters")
			.regex(
				/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
				"Password must contain a lowercase letter, an uppercase letter, a number, and a special character"
			),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});
type ResetForm = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage = () => {
	const navigate = useNavigate();
	const [token, setToken] = useState<string | null>(null);
	const [refreshToken, setRefreshToken] = useState<string | null>(null);
	const [isInvalid, setIsInvalid] = useState(false);

	const [resetPassword, { isLoading }] = useResetPasswordMutation();

	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm<ResetForm>({
		resolver: zodResolver(resetPasswordSchema),
		mode: "onChange",
		defaultValues: { password: "", confirmPassword: "" },
	});

	const onSubmit: SubmitHandler<ResetForm> = async ({ password }) => {
		if (!token || !refreshToken) {
			setIsInvalid(true);
			return;
		}

		try {
			await resetPassword({ token, refreshToken, password }).unwrap();
			navigate(pagePaths.auth.login, { replace: true });
		} catch (err) {
			console.error("Reset failed:", err);
		}
	};

	useEffect(() => {
		// Parse the hash fragment coming from the email link:
		// e.g. https://.../auth/reset-password#access_token=...&refresh_token=...&type=recovery
		const hashParams = new URLSearchParams(window.location.hash.slice(1));
		const error = hashParams.get("error");

		if (error) {
			setIsInvalid(true);
			return;
		}

		const accessToken = hashParams.get("access_token");
		const rToken = hashParams.get("refresh_token");

		if (accessToken && rToken) {
			setToken(accessToken);
			setRefreshToken(rToken);
			return;
		}

		// Fallback / guard rails
		setIsInvalid(true);
	}, []);

	return (
		<>
			<div className="min-h-screen flex flex-col items-center justify-center p-4 pt-15 bg-[url('/images/log-bg.svg')] dark:bg-[url('/images/dark-log-bg.svg')] bg-no-repeat bg-top bg-cente">
				<ThemeSwitcher2 className="fixed top-2 md:top-4 right-2 md:right-4" />
				<div className="w-full max-w-92 space-y-8">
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
							Reset Password
						</h2>
						<p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">
							Set a new password for your account
						</p>
					</div>

					<div className="w-full">
						<div className="mt-2">
							{isInvalid ? (
								<div className="text-center space-y-6">
									<p className="text-md leading-[24px] text-gray-600 dark:text-white font-normal p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
										This password reset link has expired or is no longer valid.
									</p>
									<button
										onClick={() => navigate(pagePaths.auth.forgotPassword)}
										className="site-btn md w-full"
									>
										Request New Reset Link
									</button>
								</div>
							) : token ? (
								<form className="mb-4" onSubmit={handleSubmit(onSubmit)}>
									<CustomInput
										{...register("password")}
										label="New Password"
										type="password"
										errMsg={errors.password?.message}
									/>
									<CustomInput
										{...register("confirmPassword")}
										label="Confirm New Password"
										type="password"
										errMsg={errors.confirmPassword?.message}
									/>
									<button
										disabled={isLoading || !isValid}
										type="submit"
										className={`site-btn md w-full ${
											isLoading || !isValid ? "opacity-70 pointer-events-none" : ""
										}`}
									>
										{isLoading ? "Resetting…" : "Reset Password"}
									</button>
								</form>
							) : (
								<div className="text-center text-sm text-gray-500 dark:text-white">
									Validating token...
								</div>
							)}
						</div>
					</div>

					<p className="text-center text-sm text-gray-500">
						By continuing, you agree to our Terms of Service and Privacy Policy.
					</p>
				</div>
			</div>
		</>
	);
};

export default ResetPasswordPage;
