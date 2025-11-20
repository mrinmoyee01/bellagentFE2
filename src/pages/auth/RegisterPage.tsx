import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { FormProvider, useForm } from "react-hook-form";
import Slider from "react-slick";

import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2.tsx";
import { CustomInput } from "@/components";
import { pagePaths } from "@/configs/pagePaths";
import { useRegisterMutation } from "@/store/api/authApi";
import { signInWithGoogle } from "@/libs/supabase/auth";
import { storeIntentParamsFromUrl, buildUrlWithStoredParams } from "@/utils/intentIdStorage";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

/**
 * sanitizeFullName:
 * - Client-side sanitizer for "full name" inputs:
 *   - Unicode normalizes (NFKC), strips basic HTML tags, removes control chars,
 *     removes characters not in allowed set (letters, combining marks, apostrophe,
 *     hyphen, dot, space), collapses whitespace, trims, and limits length.
 * - IMPORTANT: This is for client-side normalization/UX only. Server MUST also
 *   perform validation/sanitization before persisting or using names.
 */
export const sanitizeFullName = (value: unknown) => {
	// If not a string, return as-is (z.preprocess expects original type passthrough)
	if (typeof value !== "string") return value;

	// 1) Unicode normalize so visually identical characters are canonicalized.
	let s = value.normalize("NFKC");

	// 2) Remove any HTML tags (basic)
	s = s.replace(/<[^>]*>?/gm, "");

	// 3) Remove C0/C1 control characters
	s = s.replace(/[\u0000-\u001F\u007F-\u009F]/g, "");

	// 4) Remove everything that's NOT:
	//    - Letters (\p{L}), combining marks (\p{M}) (to allow accents),
	//    - apostrophe ('), hyphen (-), dot (.), space
	//    This strips digits, emojis, symbols, and other punctuation.
	// Note: 'u' (unicode) flag required for \p escapes.
	s = s.replace(/[^\p{L}\p{M}'\-\.\s]/gu, "");

	// 5) Collapse multiple whitespace into single space and trim
	s = s.replace(/\s+/g, " ").trim();

	// 6) Prevent leading/trailing punctuation (in case something slipped through)
	s = s.replace(/^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu, "");

	// 7) Enforce a safe maximum length for names (client-side). Server should also enforce.
	const MAX_NAME_LENGTH = 100;
	if (s.length > MAX_NAME_LENGTH) {
		s = s.slice(0, MAX_NAME_LENGTH).trim();
	}

	return s;
};

/** Basic email sanitizer for client side normalization */
export const sanitizeEmail = (value: unknown) => {
	if (typeof value !== "string") return value;
	return value.trim().toLowerCase();
};

// Zod schema with preprocessors to sanitize inputs before validation
const registerSchema = z.object({
	fullName: z.preprocess(
		sanitizeFullName,
		z
			.string()
			.min(2, "Full name must be at least 2 characters")
			.max(100, "Full name must be at most 100 characters")
			.regex(
				/^[\p{L}\p{M}'\-\.\s]+$/u,
				"Full name can only contain letters, spaces, apostrophes, hyphens and dots"
			)
			.refine((val) => !/^[\p{P}\p{S}]/u.test(val) && !/[\p{P}\p{S}]$/u.test(val), {
				message: "Full name cannot start or end with punctuation",
			})
	),
	email: z.preprocess(sanitizeEmail, z.string().min(1, "Email is required").email("Invalid email address")),
	// For password: we intentionally do not strip tags or alter content heavily.
	// We do a minimal preprocess (keep original) to avoid surprising the user by changing password characters.
	password: z.preprocess(
		(val) => (typeof val === "string" ? val : val),
		z
			.string()
			.min(1, "Password is required")
			.min(8, "Password must be at least 8 characters")
			.regex(
				/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
				"Password must contain lowercase, uppercase, number & special char"
			)
	),
});
type FormValues = z.infer<typeof registerSchema>;

const RegisterWizard: React.FC = () => {
	const navigate = useNavigate();
	const [queryValue, setQueryValue] = React.useState("");
	const [typeValue, setTypeValue] = React.useState("");
	const [searchParams] = useSearchParams();
	const [registerUser, { isLoading: apiLoading }] = useRegisterMutation();

	// IMPORTANT TYPE FIX:
	// Cast zodResolver(...) to Resolver<FormValues> so TypeScript knows the resolver
	// matches the useForm<FormValues> generic. This resolves the "unknown vs string" mismatch.
	const methods = useForm<FormValues>({
		resolver: zodResolver(registerSchema) as Resolver<FormValues>,
		mode: "onSubmit",
		reValidateMode: "onChange",
		defaultValues: {
			fullName: "",
			email: "",
			password: "",
		},
	});
	const {
		trigger,
		getValues,
		handleSubmit,
		reset,
		register,
		formState: { errors },
	} = methods;

	// Local submitting state and mutex to prevent double submission (double-click)
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const isSubmittingRef = React.useRef(false);

	React.useEffect(() => {
		reset({ fullName: "", email: "", password: "" });
	}, [reset]);

	// Store intentId and plan parameters in localStorage when page loads

	React.useEffect(() => {
		const q = searchParams.get("q");
		const type = searchParams.get("type");

		if (type) {
			setTypeValue(type);
		} else if (q) {
			setQueryValue(q);
		}

		storeIntentParamsFromUrl(searchParams); // always run for intent-id
	}, [searchParams]);

	// Combined loading state that considers both RTK query loading and local submitting mutex
	const effectiveLoading = apiLoading || isSubmitting;

	// Handler for form submit
	const onSubmit = async () => {
		// Prevent double submits using mutex
		if (isSubmittingRef.current) {
			return;
		}
		isSubmittingRef.current = true;
		setIsSubmitting(true);

		try {
			// Trigger validation for the explicit fields
			const ok = await trigger(["fullName", "email", "password"]);
			if (!ok) {
				// Release mutex before returning
				isSubmittingRef.current = false;
				setIsSubmitting(false);
				return;
			}

			// Get raw values from the form
			const rawValues = getValues();
			const rawFullName = rawValues.fullName;
			const rawEmail = rawValues.email;
			const rawPassword = rawValues.password;

			// Even though zod resolver preprocesses for validation, ensure we send
			// explicitly sanitized values to the backend.
			const sanitizedFullName = sanitizeFullName(rawFullName) as string;
			const sanitizedEmail = sanitizeEmail(rawEmail) as string;
			const passwordToSend = rawPassword; // do not mutate password

			// Call register mutation
			await registerUser({
				fullName: sanitizedFullName,
				email: sanitizedEmail,
				password: passwordToSend,
			}).unwrap();

			// Build login path with stored parameters (intentId stays in localStorage for email verification)
			const loginPath = buildUrlWithStoredParams(pagePaths.auth.login);

			// Attempt react-router navigation with fallback
			try {
				navigate(pagePaths.auth.confirmEmail);
				// navigate(loginPath);
			} catch (navError) {
				console.error("React Router navigation failed:", navError);
				window.location.href = loginPath;
			}
		} catch (err: any) {
			// Log and display errors appropriately.
			console.error("Registration error:", err);
		} finally {
			// release mutex
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	const handleGoogleLogin = async () => {
		// Prevent invoking google sign-in when already submitting
		if (isSubmittingRef.current) return;

		isSubmittingRef.current = true;
		setIsSubmitting(true);
		try {
			const { data, error } = await signInWithGoogle();
			if (error) {
				console.error("Google sign-in error:", error);
				// Optionally set a form-level error or toast
			} else {
				console.log(data);
			}
		} finally {
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	// SLIDER
	const settings = {
		dots: true,
		infinite: true,
		speed: 2400,
		autoplaySpeed: 6000,
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: true,
	};

	return (
		<>
			<FormProvider {...methods}>
				{/* noValidate disables native browser validation UI in favor of react-hook-form + zod */}
				<form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={effectiveLoading}>
					<div className="min-h-screen flex flex-nowrap items-center justify-center md:[align-items:normal] md:justify-normal gap-8 p-4 pt-15 md:pt-4">
						<ThemeSwitcher2 className="fixed top-2 md:top-7 right-2 md:right-7" />
						<div className="max-w-90 md:max-w-1/2 w-full md:w-1/2 flex items-center justify-center md:py-15">
							<div className="w-full max-w-90 space-y-8">
								<div className="text-center md:text-left">
									<a className="inline-flex items-start space-x-2" href="/">
										<img
											src="/images/bellagent-logo.svg"
											alt=""
											className="max-w-[140px] block dark:hidden"
										/>
										<img
											src="/images/bellagent-white-logo.svg"
											alt=""
											className="max-w-[140px] hidden dark:block"
										/>
									</a>
									<h2 className="mt-6 text-gray-900 dark:text-white text-[30px] leading-[38px] font-semibold text-center md:text-left">
										Sign up
										{queryValue}
										{typeValue}
									</h2>
									<p className="mt-2.5 text-md leading-[24px] text-gray-600 dark:text-white font-normal">
										Start your 30-day free trial.
									</p>
								</div>

								<div className="w-full">
									{/* Full Name */}
									<CustomInput
										label="Full Name"
										{...register("fullName")}
										errMsg={errors.fullName?.message}
										required
										autoComplete="name"
									/>

									{/* Email */}
									<CustomInput
										{...register("email")}
										label="Email"
										type="email"
										errMsg={errors.email?.message}
										required
										autoComplete="email"
									/>

									{/* Password */}
									<CustomInput
										{...register("password")}
										label="Password"
										type="password"
										errMsg={errors.password?.message}
										required
										autoComplete="new-password"
									/>

									{/* Submit button: disabled while effectiveLoading (api or local mutex). */}
									<button
										type="submit"
										disabled={effectiveLoading}
										aria-disabled={effectiveLoading}
										aria-busy={effectiveLoading}
										className={`inline-flex items-center justify-center w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none mt-2 ${
											effectiveLoading ? "opacity-70 pointer-events-none" : ""
										}`}
									>
										{effectiveLoading && (
											<div
												className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
												role="status"
												aria-hidden="true"
											/>
										)}
										{effectiveLoading ? "Submitting..." : "Get started"}
									</button>

									{/* Google sign-up button - also disabled while loading */}
									<button
										type="button"
										onClick={handleGoogleLogin}
										disabled={effectiveLoading}
										aria-disabled={effectiveLoading}
										className={`flex items-center justify-center gap-2 w-full py-2 min-h-11 bg-white text-gray-700 font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none border border-gray-300 mt-4 ${
											effectiveLoading ? "opacity-70 pointer-events-none" : ""
										}`}
									>
										<img src="/images/icons/google-icon.svg" alt="" className="block h-6" /> Sign up
										with Google
									</button>

									<p className="block text-center text-gray-600 dark:text-white text-sm font-normal mt-8">
										Already have an account?{" "}
										<Link
											to={pagePaths.auth.login}
											className="text-brand-700 font-semibold cursor-pointer hover:underline"
										>
											Login
										</Link>
									</p>
								</div>
							</div>
						</div>

						<div className="w-1/2 min-h-full hidden md:flex items-center justify-center rounded-[20px] px-8 py-16 bg-[linear-gradient(146.06deg,#6C46F3_7.29%,#63BDEF_92.53%)]">
							<div className="flex flex-col w-full max-w-[456px]">
								<div className="flex flex-col gap-4 bg-gray-50 p-5 rounded-[16px] mb-8">
									<div className="flex flex-col max-w-[340px]">
										<div className="flex justify-between items-center text-gray-700 text-[12px] leading-[20px] mb-1.5">
											<span className="text-sm font-medium">You</span>
											<span>Friday 2:20pm</span>
										</div>
										<div className="bg-white border border-gray-200 rounded-[0px_8px_8px_8px] px-3 py-2 text-gray-900 text-md leading-[24px]">
											Enter direct copy of the request sent so they feel heard. If it’s really
											long we can...
											<span className="block w-full text-[12px] leading-[16px] italic text-brand-400 mt-2.5">
												Excerpt of full message
											</span>
										</div>
									</div>

									<div className="flex flex-col max-w-[340px] self-end">
										<div className="flex justify-between items-center text-brand-600 text-[12px] leading-[20px] mb-1.5">
											<span className="text-sm font-medium">Bellagent</span>
											<span>Friday 2:20pm</span>
										</div>
										<div className="bg-white border border-gray-200 rounded-[8px_0px_8px_8px] px-3 py-2 text-gray-900 text-md leading-[24px]">
											Thank you for your request! Please complete your account setup so we can get
											started.
										</div>
									</div>
								</div>

								<h2 className="text-white text-2xl leading-[38px]">
									Your AI Workflow Partner Built to{" "}
									<span className="block w-full font-semibold">Save You Time, Not Add Tasks</span>
								</h2>
								<span className="text-white text-md leading-[22px] font-medium mt-4">
									Bellagent helps you streamline, automate, and scale repetitive workflows - no coding
									or complexity required.
								</span>
								<div className="flex flex-col gap-5 mt-8">
									<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
										<img
											src="/images/icons/check-icon-purple.svg"
											alt=""
											className="h-6 w-auto absolute top-0 left-0"
										/>
										<span className="font-bold">Automate instantly:</span> Build and launch your
										first workflow in minutes - no tech setup needed.
									</div>

									<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
										<img
											src="/images/icons/check-icon-purple.svg"
											alt=""
											className="h-6 w-auto absolute top-0 left-0"
										/>
										<span className="font-bold">Smart by design:</span> Let AI handle triggers,
										tasks, and responses with precision.
									</div>

									<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
										<img
											src="/images/icons/check-icon-purple.svg"
											alt=""
											className="h-6 w-auto absolute top-0 left-0"
										/>
										<span className="font-bold">Grow efficiently:</span> From solo creators to
										teams, scale your processes effortlessly.
									</div>
								</div>
							</div>
						</div>

						{/* <div className="w-1/2 min-h-full hidden md:flex items-center justify-center rounded-[20px] px-8 py-16 [background-image:linear-gradient(45deg,_var(--brand-800)_0%,_var(--brand-400)_100%)]">
							<div className="w-full max-w-[516px]">
								<Slider {...settings} className="register-slider">
									<div>
										<div className="block w-full rounded-[20px] overflow-hidden">
											<img src="/images/register-image.png" alt="" className="w-full h-auto" />
										</div>
										<h2 className="text-[24px] font-semibold text-white text-center mt-10">
											Introducing Bellagent
										</h2>
										<p className="text-sm font-normal text-brand-200 text-center mt-3">
											Powerful, self-serve product and growth analytics to help you convert,
											engage, and retain more users.
										</p>
									</div>
									<div>
										<div className="block w-full rounded-[20px] overflow-hidden">
											<img src="/images/register-image-2.png" alt="" className="w-full h-auto" />
										</div>
										<h2 className="text-[24px] font-semibold text-white text-center mt-10">
											Introducing Bellagent
										</h2>
										<p className="text-sm font-normal text-brand-200 text-center mt-3">
											Powerful, self-serve product and growth analytics to help you convert,
											engage, and retain more users.
										</p>
									</div>
									<div>
										<div className="block w-full rounded-[20px] overflow-hidden">
											<img src="/images/register-image-3.png" alt="" className="w-full h-auto" />
										</div>
										<h2 className="text-[24px] font-semibold text-white text-center mt-10">
											Introducing Bellagent
										</h2>
										<p className="text-sm font-normal text-brand-200 text-center mt-3">
											Powerful, self-serve product and growth analytics to help you convert,
											engage, and retain more users.
										</p>
									</div>
								</Slider>
							</div>
						</div> */}
					</div>
				</form>
			</FormProvider>
		</>
	);
};

export default RegisterWizard;
