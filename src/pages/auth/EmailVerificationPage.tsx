import React from "react";
import { useNavigate } from "react-router-dom";

import { pagePaths } from "@/configs/pagePaths";

const EmailVerificationPage: React.FC = () => {
	const navigate = useNavigate();

	return (
		<div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
			{/* Left Section */}
			<div className="flex flex-col justify-center px-10 py-16">
				<a className="inline-flex items-start space-x-2" href="/">
					<img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
					<img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block" />
				</a>

				<h1 className="text-3xl font-bold mb-4">Please Confirm Your Email to Continue</h1>

				<p className="text-gray-600 mb-6">
					We've just sent a <span className="font-medium">confirmation link</span> to your email address.
					<br />
					<br />
					Please click the link to verify your address and activate your Bellagent account.
					<br />
					<br />
					Once confirmed, you'll be ready to create your first automated workflow.
				</p>

				<p className="text-gray-600">
					Didn't get it? Check the spam folder or{" "}
					<button
						onClick={() => navigate(pagePaths.auth.resenndEmail)}
						className="text-blue-600 hover:underline"
					>
						try resending
					</button>
					.
				</p>
			</div>

			{/* Right Section */}
			<div className="bg-gradient-to-br from-purple-500 to-blue-500 text-white flex items-center p-10 rounded-l-3xl">
				<div className="max-w-md mx-auto">
					<h2 className="text-2xl font-semibold mb-4">Your AI Workflow Partner</h2>
					<h3 className="text-xl font-bold mb-8">Built to Save You Time, Not Add Tasks</h3>

					<ul className="space-y-6 text-lg">
						<li className="flex items-start gap-3">
							<span className="text-white text-2xl">✔</span>
							<div>
								<span className="font-semibold">Automate instantly:</span> Build and launch your first
								workflow in minutes – no tech setup needed.
							</div>
						</li>

						<li className="flex items-start gap-3">
							<span className="text-white text-2xl">✔</span>
							<div>
								<span className="font-semibold">Smart by design:</span> Let AI handle triggers, tasks,
								and responses with precision.
							</div>
						</li>

						<li className="flex items-start gap-3">
							<span className="text-white text-2xl">✔</span>
							<div>
								<span className="font-semibold">Grow efficiently:</span> From solo creators to teams,
								scale your processes effortlessly.
							</div>
						</li>
					</ul>
				</div>
			</div>
		</div>
	);
};

export default EmailVerificationPage;
