import React from "react";

const EmailResendPage: React.FC = () => {
	return (
		<div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
			<div className="w-full max-w-6xl bg-white rounded-xl shadow overflow-hidden grid grid-cols-1 md:grid-cols-2">
				{/* Left Section */}
				<div className="p-14 flex flex-col justify-center">
					<img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
					<img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block" />

					<h1 className="text-3xl font-bold mb-4">Please Confirm Your Email to Continue</h1>

					<p className="text-gray-600 mb-4">
						We've just sent a <span className="font-medium">confirmation link</span> to your email address.
					</p>

					<p className="text-gray-600 mb-4">
						Please click the link to verify your address and activate your Bellagent account.
					</p>

					<p className="text-gray-600 mb-6">
						Once confirmed, you'll be ready to create your first automated workflow.
					</p>

					<p className="text-gray-600">
						Email confirmation has been resent. If you are still experiencing issues, please try{" "}
						<a href="#" className="text-indigo-600 underline font-medium">
							creating an account with a different email
						</a>{" "}
						or{" "}
						<a href="#" className="text-indigo-600 underline font-medium">
							contact our sales team
						</a>
						.
					</p>
				</div>

				{/* Right Section */}
				<div className="relative p-6">
					<div className="absolute inset-0 rounded-xl overflow-hidden">
						<img
							src="/mnt/data/4e98e8c5-5c68-473f-b85e-bcbce101d165.png"
							alt="Right panel"
							className="w-full h-full object-cover"
						/>
					</div>

					<div className="relative h-full flex items-center p-12 text-white">
						<div className="max-w-sm">
							<h2 className="text-xl font-semibold mb-2">
								Your AI Workflow Partner — Built to Save You Time, Not Add Tasks
							</h2>

							<p className="text-sm mb-8">
								Bellagent helps you streamline, automate, and scale repetitive workflows — no coding or
								complexity required.
							</p>

							<ul className="space-y-4 text-sm">
								<li className="flex gap-3">
									<span>✔</span>
									<span>
										<strong>Automate instantly:</strong> Build and launch your first workflow in
										minutes — no tech setup needed.
									</span>
								</li>
								<li className="flex gap-3">
									<span>✔</span>
									<span>
										<strong>Smart by design:</strong> Let AI handle triggers, tasks, and responses
										with precision.
									</span>
								</li>
								<li className="flex gap-3">
									<span>✔</span>
									<span>
										<strong>Grow efficiently:</strong> From solo creators to teams, scale your
										processes effortlessly.
									</span>
								</li>
							</ul>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EmailResendPage;
