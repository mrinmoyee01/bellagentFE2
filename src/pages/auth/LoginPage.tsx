import React from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";

import { toast } from "react-toastify";

import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2.tsx";
import { CustomInput, SessionOverrideModal } from "@/components";
import PageLoader from "@/components/PageLoader";
import { pagePaths } from "@/configs/pagePaths";
import { setUser } from "@/store/slices/authSlice";
// import { USER_ROLES } from "@/helpers/constants";
import { useLoginMutation, useResendConfirmationMutation, useOauthSyncMutation } from "@/store/api/authApi";
// import { signInWithGoogle } from "@/libs/supabase/auth"; // No longer used directly
import { supabase } from "@/libs/supabaseClient";
import { storeIntentParamsFromUrl, buildUrlWithStoredParams } from "@/utils/intentIdStorage";
import { getLastRoute } from "@/utils/lastRouteStorage";
import { getFirstAllowedMenuPath, isPathAllowedByMenu } from "@/utils/menuAccess";

import unifiedMenuList from "@/configs/menuConfig";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

const loginSchema = z
	.object({
		email: z.string().min(1, "Email is required").email("Invalid email address"),
		password: z.string().optional(),
		loginMethod: z.enum(["password", "magic_link"]),
	})
	.refine(
		(data) => {
			if (data.loginMethod === "password") {
				return !!data.password && data.password.length >= 8;
			}
			return true;
		},
		{
			message: "Password must be at least 8 characters",
			path: ["password"],
		}
	);

type typeLoginFormInputs = z.infer<typeof loginSchema>;

const LoginPage = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();

	const [login, { isLoading }] = useLoginMutation();
	const [oauthSync] = useOauthSyncMutation();
	const [showEmailVerifyAlert, setShowEmailVerifyAlert] = React.useState(false);
	const [resendEmail] = useResendConfirmationMutation();
	const [successMsg, setSuccessMsg] = React.useState(false);
	const [dynamicSuccessContent, setDynamicSuccessContent] = React.useState<{
		title: string;
		description: string;
	} | null>(null);
	const [isGoogleLoggingIn, setIsGoogleLoggingIn] = React.useState(false);

	const [showOverrideModal, setShowOverrideModal] = React.useState(false);
	const [pendingOverrideFlow, setPendingOverrideFlow] = React.useState<"email" | "google" | null>(null);
	const [pendingEmailData, setPendingEmailData] = React.useState<typeLoginFormInputs | null>(null);
	const [isOverrideLoading, setIsOverrideLoading] = React.useState(false);
	const [loginMethod, setLoginMethod] = React.useState<"password" | "magic_link">("magic_link");

	React.useEffect(() => {
		if (location.state?.fromPaymentSuccess) {
			setSuccessMsg(true);
			setShowEmailVerifyAlert(false);

			if (location.state.successTitle && location.state.successDescription) {
				setDynamicSuccessContent({
					title: location.state.successTitle,
					description: location.state.successDescription,
				});
			}

			// Clear state so refresh
			navigate(window.location.pathname, { replace: true, state: null });
		}
	}, [location.state, navigate]);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
		getValues,
		setValue,
	} = useForm<typeLoginFormInputs>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "", password: "", loginMethod: "magic_link" },
	});

	React.useEffect(() => {
		setValue("loginMethod", loginMethod);
	}, [loginMethod, setValue]);

	React.useEffect(() => {
		reset({ email: "", password: "", loginMethod: "magic_link" });
	}, [reset]);

	// Store intentId and plan parameters in localStorage when page loads
	React.useEffect(() => {
		storeIntentParamsFromUrl(searchParams);
	}, [searchParams]);

	const oauthSyncAttempted = React.useRef(false);

	const handleNavigate = React.useCallback(
		(user: any) => {
			if (!user) return;

			// Derive permissions directly from the user object to avoid dependency on usePermissions hook
			const permissions = user.roleWithPermission?.permissions || [];
			const permissionSlugs = permissions.map((p: any) => p.slug);

			const hasPermission = (slug: string) => permissionSlugs.includes(slug);

			// Resolve post-login target honoring last allowed route
			const guards = {
				hasPermission,
				hasAnyPermission: (slugs: string[]) => slugs.some((slug) => hasPermission(slug)),
				hasAllPermission: (slugs: string[]) => slugs.every((slug) => hasPermission(slug)),
			};
			const isMenuItemVisible = (item: (typeof unifiedMenuList)[number]) => {
				if (user?.roleWithPermission?.slug === "subscriber" && user?.isQuestionnairesCompleted === false) {
					return item.text === "Subscription Plans";
				}
				const excludedItems = ["Need Help", "Help Center", "Settings"];
				return !excludedItems.includes(item.text);
			};
			const lastRoute = getLastRoute();
			const allowedLast = lastRoute && isPathAllowedByMenu(lastRoute, guards, isMenuItemVisible);
			const firstAllowed = getFirstAllowedMenuPath(guards, isMenuItemVisible);

			// "Complete profile" flow is deprecated.
			// After login, all roles (including subscribers) go to the best allowed route.
			const target = allowedLast ? lastRoute! : firstAllowed || buildUrlWithStoredParams(pagePaths.home);
			navigate(target, { replace: true });
		},
		[navigate]
	);

	const handlerOnSubmit: SubmitHandler<typeLoginFormInputs> = async (data) => {
		try {
			const payload = {
				...data,
			};

			// Remove password if magic link
			if (data.loginMethod === "magic_link") {
				delete payload.password;
			}

			const { user, accessToken, refreshToken } = await login(payload).unwrap();
			if (user && accessToken) {
				dispatch(setUser({ user, token: accessToken }));

				// Save to localStorage for persistence
				localStorage.setItem("bellagent_token", accessToken);
				localStorage.setItem("bellagent_user", JSON.stringify(user));

				if (user.sessionVersion) {
					localStorage.setItem("bellagent_session_version", String(user.sessionVersion));
				}

				if (refreshToken) {
					localStorage.setItem("bellagent_refresh_token", refreshToken);
				}
			}

			handleNavigate(user);
		} catch (err) {
			console.error("Login failed:", err);

			const fbqError = err as FetchBaseQueryError & {
				data?: { message?: string; status?: string; error?: string };
			};

			const errorStatus = fbqError.status;

			if (
				errorStatus === 409 &&
				(fbqError.data?.status === "SESSION_ALREADY_ACTIVE" ||
					fbqError.data?.error === "SESSION_ALREADY_ACTIVE")
			) {
				setPendingOverrideFlow("email");
				setPendingEmailData(data);
				setShowOverrideModal(true);
				return;
			}

			if (fbqError.data?.message && errorStatus !== 401) {
				toast.error(fbqError.data.message);
			}

			console.log(fbqError.data?.message, "=111");

			if (errorStatus === 401) {
				if (fbqError.data?.message !== "Invalid login credentials") {
					setShowEmailVerifyAlert(true);
				}
				setSuccessMsg(false);
			} else {
				setShowEmailVerifyAlert(false);
			}
		}
	};

	const handleGoogleLogin = async () => {
		// Use direct Supabase call to control redirect URL
		const { error } = await supabase.auth.signInWithOAuth({
			provider: "google",
			options: {
				redirectTo: `${window.location.origin}/auth/login`,
				queryParams: {
					access_type: "offline",
					prompt: "consent",
				},
			},
		});
		if (error) {
			console.error("Google sign-in error:", error);
		}
	};

	// Handle OAuth callback
	React.useEffect(() => {
		const handleOAuthCallback = async () => {
			// Check if we have a hash with tokens (indicates we just came back from Google)
			if (!window.location.hash.includes("access_token")) return;

			// Prevent duplicate calls
			if (oauthSyncAttempted.current) return;
			oauthSyncAttempted.current = true;

			// Set loading state
			setIsGoogleLoggingIn(true);

			// Get session from Supabase (it parses the hash)
			const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

			if (sessionError || !sessionData.session) {
				console.error("Failed to get session from URL:", sessionError);
				setIsGoogleLoggingIn(false);
				return;
			}

			const { session } = sessionData;
			const { access_token, refresh_token, user: supUser } = session;

			if (!supUser) {
				setIsGoogleLoggingIn(false);
				return;
			}

			// Temporarily store token so oauthSync can use it in Authorization header
			localStorage.setItem("bellagent_token", access_token);
			// Also update Redux so baseQuery picks it up from state if needed (though it prefers localStorage usually)
			// dispatch(setUser({ user: { ...supUser, id: supUser.id } as any, token: access_token }));

			try {
				// Call backend to sync and get full user profile + session version
				const {
					user,
					accessToken: syncAccessToken,
					refreshToken: syncRefreshToken,
				} = await oauthSync().unwrap();

				if (user) {
					// Use backend tokens if provided, fallback to Supabase session tokens
					const finalAccessToken = syncAccessToken || access_token;
					const finalRefreshToken = syncRefreshToken || refresh_token;

					dispatch(setUser({ user, token: finalAccessToken }));

					localStorage.setItem("bellagent_token", finalAccessToken);
					localStorage.setItem("bellagent_user", JSON.stringify(user));

					if (user.sessionVersion) {
						localStorage.setItem("bellagent_session_version", String(user.sessionVersion));
					}

					if (finalRefreshToken) {
						localStorage.setItem("bellagent_refresh_token", finalRefreshToken);
					}

					// Clear hash from URL to keep it clean
					window.history.replaceState(null, "", window.location.pathname);

					// Navigate
					handleNavigate(user);
				}
			} catch (err) {
				console.error("OAuth Sync failed:", err);
				const fbqError = err as FetchBaseQueryError & {
					data?: { message?: string; status?: string; error?: string };
				};

				if (
					fbqError.status === 409 &&
					(fbqError.data?.status === "SESSION_ALREADY_ACTIVE" ||
						fbqError.data?.error === "SESSION_ALREADY_ACTIVE")
				) {
					setPendingOverrideFlow("google");
					setShowOverrideModal(true);
					setIsGoogleLoggingIn(false);
					return;
				}

				if (fbqError.data?.message) {
					toast.error(fbqError.data.message);
				}

				// Clean up if sync fails
				localStorage.removeItem("bellagent_token");
				setSuccessMsg(false);
			} finally {
				setIsGoogleLoggingIn(false);
			}
		};

		handleOAuthCallback();
	}, [dispatch, oauthSync, navigate, handleNavigate]); // Check dependencies

	const handleConfirmOverride = async () => {
		setIsOverrideLoading(true);
		try {
			let result;
			if (pendingOverrideFlow === "email" && pendingEmailData) {
				const payload: any = { ...pendingEmailData, overrideSession: true };
				if (payload.loginMethod === "magic_link") {
					delete payload.password;
				}
				result = await login(payload).unwrap();
			} else if (pendingOverrideFlow === "google") {
				result = await oauthSync({ overrideSession: true }).unwrap();
			}

			if (result?.user) {
				const { user, accessToken: syncAccessToken, refreshToken: syncRefreshToken } = result;

				// For OAuth sync, the backend might return empty strings relying on our locally cached supabase tokens
				const finalAccessToken = syncAccessToken || localStorage.getItem("bellagent_token") || "";
				const finalRefreshToken = syncRefreshToken || localStorage.getItem("bellagent_refresh_token") || "";

				dispatch(setUser({ user, token: finalAccessToken }));

				localStorage.setItem("bellagent_token", finalAccessToken);
				localStorage.setItem("bellagent_user", JSON.stringify(user));

				if (user.sessionVersion) {
					localStorage.setItem("bellagent_session_version", String(user.sessionVersion));
				}

				if (finalRefreshToken) {
					localStorage.setItem("bellagent_refresh_token", finalRefreshToken);
				}

				setShowOverrideModal(false);

				if (pendingOverrideFlow === "google") {
					window.history.replaceState(null, "", window.location.pathname);
				}
				handleNavigate(user);
			}
		} catch (err) {
			console.error("Override failed:", err);
			const fbqError = err as FetchBaseQueryError & { data?: { message?: string } };
			if (fbqError.data?.message) {
				toast.error(fbqError.data.message);
			}
			setShowOverrideModal(false);
			if (pendingOverrideFlow === "google") {
				localStorage.removeItem("bellagent_token");
			}
		} finally {
			setIsOverrideLoading(false);
			setPendingOverrideFlow(null);
			setPendingEmailData(null);
		}
	};

	const handleCancelOverride = () => {
		setShowOverrideModal(false);
		setPendingOverrideFlow(null);
		setPendingEmailData(null);
		if (pendingOverrideFlow === "google") {
			localStorage.removeItem("bellagent_token");
		}
	};

	const handleResend = async () => {
		const email = getValues("email"); // ✨ user typed email
		if (!email) return;

		try {
			await resendEmail({ email }).unwrap();
			setShowEmailVerifyAlert(false);
		} catch (err) {
			console.error("Resend failed:", err);
		}
	};

	if (isGoogleLoggingIn) {
		return (
			<PageLoader
				title="Verifying Google Login..."
				description="Please wait while we secure your session and prepare your workspace."
			/>
		);
	}

	return (
		<>
			<div className="min-h-screen flex flex-col items-center justify-center p-4 pt-15 bg-[url('/images/log-bg.svg')] dark:bg-[url('/images/dark-log-bg.svg')] bg-no-repeat bg-top bg-cente">
				<ThemeSwitcher2 className="fixed top-2 md:top-4 right-2 md:right-4" />
				<SessionOverrideModal
					open={showOverrideModal}
					loading={isOverrideLoading}
					onConfirm={handleConfirmOverride}
					onCancel={handleCancelOverride}
				/>
				<div className="w-full max-w-90 space-y-8">
					<div className="text-center">
						<a className="inline-flex items-center space-x-2" href="/">
							<img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
							<img
								src="/images/bellagent-white-logo.svg"
								alt=""
								className="max-w-[140px] hidden dark:block"
							/>
						</a>
						{showEmailVerifyAlert && (
							<div className="c-alert warning mt-6">
								<span className="icon">
									<img src="/images/icons/warning-icon.svg" alt="" />
								</span>
								<button className="icon-btn" onClick={() => setShowEmailVerifyAlert(false)}>
									<img src="/images/icons/cross-icon-2.svg" alt="" />
								</button>
								<h2>Please Confirm Your Email to Continue</h2>
								<p>
									This email was used to create an account, but it hasn’t been verified yet. Please
									check your inbox and click the verification link to continue.
								</p>
								<div className="c-alert-btns">
									<span className="txt-btn cancel" onClick={() => setShowEmailVerifyAlert(false)}>
										Dismiss
									</span>
									<span onClick={handleResend} className="txt-btn">
										Resend Confirmation Email
									</span>
								</div>
							</div>
						)}

						{successMsg && (
							<div className="c-alert warning mt-6">
								<span className="icon">
									<img src="/images/icons/check-circle.svg" alt="" />
								</span>
								<button className="icon-btn" onClick={() => setSuccessMsg(false)}>
									<img src="/images/icons/cross-icon-2.svg" alt="" />
								</button>
								<h2>
									{dynamicSuccessContent?.title
										? `${dynamicSuccessContent.title} Welcome to Bellagent.`
										: "Welcome to Bellagent."}
								</h2>
								<p>
									{dynamicSuccessContent?.description
										? `${dynamicSuccessContent.description} Login to start exploring Bellagent and build your first automation in just a few clicks.`
										: "Login to start exploring Bellagent and build your first automation in just a few clicks."}
								</p>
							</div>
						)}
						<h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center">
							Log in to your account
						</h2>
						<p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">
							Welcome back! Please enter your details.
						</p>
						<div></div>
					</div>

					<div className="w-full">
						{/* <div className="relative mb-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-gray-300"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-gray-500">Or continue with</span>
                            </div>
                        </div> */}

						<div
							className="items-center justify-center rounded-md bg-gray-50 dark:bg-[#2F333D] grid grid-cols-2 mb-6 border border-gray-200 dark:border-[#515151]"
							style={{ outline: "none" }}
						>
							<Link
								to={
									searchParams.toString()
										? `${pagePaths.auth.register}?${searchParams.toString()}`
										: pagePaths.auth.register
								}
								className="h-9 bg-transparent inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-semibold text-gray-500 dark:text-[#FBFAFF] hover:text-[var(--brand-500)] transition-all outline-none shadow-none border-0 cursor-pointer"
							>
								Sign Up
							</Link>
							<span
								data-state="active"
								className="h-9 bg-white inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-semibold text-gray-700 transition-all shadow-none border border-solid border-gray-300 outline-none cursor-default"
							>
								Log In
							</span>
						</div>
						<div className="w-full">
							{/* Login Method Toggle */}
							<div
								className="items-center justify-center rounded-md bg-gray-50 dark:bg-[#2F333D] grid grid-cols-2 mb-6 border border-gray-200 dark:border-[#515151] p-1"
								style={{ outline: "none" }}
							>
								<button
									type="button"
									onClick={() => setLoginMethod("password")}
									className={`h-8 inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-semibold transition-all outline-none border-0 cursor-pointer ${
										loginMethod === "password"
											? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm"
											: "bg-transparent text-gray-500 dark:text-gray-400 hover:text-[var(--brand-500)]"
									}`}
								>
									Use Password
								</button>
								<button
									type="button"
									onClick={() => setLoginMethod("magic_link")}
									className={`h-8 inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-semibold transition-all outline-none border-0 cursor-pointer ${
										loginMethod === "magic_link"
											? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm"
											: "bg-transparent text-gray-500 dark:text-gray-400 hover:text-[var(--brand-500)]"
									}`}
								>
									Email Me a Login Link
								</button>
							</div>

							<div className="mt-2" style={{ animationDuration: "0s" }}>
								<form className="mb-4" onSubmit={handleSubmit(handlerOnSubmit)}>
									<input type="hidden" {...register("loginMethod")} />
									<CustomInput
										{...register("email")}
										label="Email"
										errMsg={errors.email?.message}
										required
										autoComplete="email"
									/>

									{loginMethod === "password" && (
										<>
											<CustomInput
												{...register("password")}
												label="Password"
												type="password"
												errMsg={errors.password?.message}
												required
												autoComplete="current-password"
											/>

											<div className="flex items-start mb-4">
												<div className="inline-flex pr-2">
													<label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
														<input
															type="checkbox"
															className="opacity-0 absolute top-0 left-0 peer"
														/>
														<span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] before:content-[''] before:absolute before:left-1 before:top-0.25 before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span>
														Remember for 30 days
													</label>
												</div>
												<Link
													to={pagePaths.auth.forgotPassword}
													className="text-sm text-brand-700 font-semibold hover:underline ml-auto"
												>
													Forgot password?
												</Link>
											</div>
										</>
									)}

									{loginMethod === "magic_link" && (
										<p className="text-sm text-gray-500 mb-6 font-medium">
											We’ll send you a secure login link to your email.
										</p>
									)}
									<button type="submit" className="site-btn md w-full" disabled={isLoading}>
										{isLoading && (
											<div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
										)}
										{isLoading
											? "Processing…"
											: loginMethod === "magic_link"
												? "Email Me a Login Link"
												: "Login"}
									</button>
									<button
										type="button"
										onClick={handleGoogleLogin}
										className="flex items-center justify-center gap-2 w-full py-2 min-h-11 bg-white text-gray-700 font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none border border-gray-300 mt-4"
									>
										<img src="/images/icons/google-icon.svg" alt="" className="block h-6" /> Sign in
										with Google
									</button>

									<p className="block text-center text-gray-600 dark:text-white text-sm font-normal mt-8">
										{`Don't have an account?`}{" "}
										<Link
											to={
												searchParams.toString()
													? `${pagePaths.auth.register}?${searchParams.toString()}`
													: pagePaths.auth.register
											}
											className="text-brand-700 font-semibold cursor-pointer hover:underline"
										>
											Sign up
										</Link>
									</p>
								</form>
							</div>
						</div>
					</div>

					{/* <p className="text-center text-sm text-gray-500">By continuing, you agree to our Terms of Service and Privacy Policy.</p> */}
				</div>
			</div>
		</>
	);
};

export default LoginPage;
