import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { pagePaths } from "@/configs/pagePaths";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { useResendConfirmationMutation } from "@/store/api/authApi";
import { envConfig } from "@/configs/env";

const EmailVerificationPage: React.FC = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const email = location.state?.email;

	const [resendEmail] = useResendConfirmationMutation();

	const handleResend = async () => {
		if (!email) return;

		try {
			await resendEmail({ email }).unwrap();
			// if success
			navigate(pagePaths.auth.resenndEmail);
		} catch (err) {
			console.error("Resend failed:", err);
		}
	};

	console.log(envConfig.PUBLIC_URL, "envConfig==");

	return (
		<div className="min-h-screen flex flex-nowrap items-center justify-center md:[align-items:normal] md:justify-normal gap-8 p-4 pt-15 md:pt-4">
			<ThemeSwitcher2 className="fixed top-2 md:top-7 right-2 md:right-7" />
			<div className="max-w-90 md:max-w-1/2 w-full md:w-1/2 flex items-center justify-center md:py-15">
				<div className="w-full max-w-90 space-y-8">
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
								Please Confirm Your Email to Continue
							</h2>
							<div className="flex flex-col gap-3 mt-4 text-md leading-[24px] text-gray-600 dark:text-white font-normal">
								<p>
									We’ve just sent a{" "}
									<span className="font-bold">confirmation link to your email address.</span>
								</p>
								<p>Please click the link to verify your address and activate your Bellagent account.</p>
								<p>Once confirmed, you’ll be ready to create your first automated workflow.</p>
							</div>
							<p className="block text-gray-600 dark:text-white text-md leading-[24px] font-bold mt-8">
								Didn't receive an email?{" "}
								<span
									onClick={handleResend}
									className="text-brand-700 font-bold cursor-pointer hover:underline"
								>
									Click here
								</span>{" "}
								to resend or{" "}
								<span
									className="text-brand-700 font-bold cursor-pointer hover:underline"
									onClick={() => {
										window.location.href = `${envConfig.PUBLIC_URL}/contact-us`;
									}}
								>
									click here
								</span>{" "}
								to contact our support team.
								{/* <span
									onClick={handleResend}
									className="text-brand-700 font-bold cursor-pointer hover:underline"
								>
									{isLoading ? "Sending..." : "try resending."}
								</span> */}
							</p>
						</div>
					</div>
				</div>
			</div>

			<div className="w-1/2 min-h-full hidden md:flex items-center justify-center rounded-[20px] px-8 py-16 bg-[linear-gradient(146.06deg,#6C46F3_7.29%,#63BDEF_92.53%)]">
				<div className="flex flex-col w-full max-w-[456px]">
					<h2 className="text-white text-2xl leading-[38px]">
						Your AI Workflow Partner
						<span className="block w-full font-semibold">Built to Save You Time, Not Add Tasks</span>
					</h2>
					<span className="text-white text-md leading-[22px] font-medium mt-4">
						Bellagent helps you streamline, automate, and scale repetitive workflows — no coding or
						complexity required.
					</span>
					<div className="flex flex-col gap-5 mt-8">
						<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
							<img
								src="/images/icons/check-icon-purple.svg"
								alt=""
								className="h-6 w-auto absolute top-0 left-0"
							/>
							<span className="font-bold">Automate instantly:</span> Build and launch your first workflow
							in minutes - no tech setup needed.
						</div>

						<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
							<img
								src="/images/icons/check-icon-purple.svg"
								alt=""
								className="h-6 w-auto absolute top-0 left-0"
							/>
							<span className="font-bold">Smart by design:</span> Let AI handle triggers, tasks, and
							responses with precision.
						</div>

						<div className="block relative pl-9.5 text-gray-100 text-md leading-[24px]">
							<img
								src="/images/icons/check-icon-purple.svg"
								alt=""
								className="h-6 w-auto absolute top-0 left-0"
							/>
							<span className="font-bold">Grow efficiently:</span> From solo creators to teams, scale your
							processes effortlessly.
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EmailVerificationPage;
