import React from "react";
import { CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";

import {
	useGetCreditsQuery,
	useGetCurrentSubscriptionQuery,
	useGetPlansCatalogQuery,
} from "@/store/api/subscriptionApi";

const SubscriptionPage: React.FC = () => {
	const { data: credits, isLoading: isLoadingCredits } = useGetCreditsQuery();
	const { data: currentSubscription, isLoading: isLoadingSubscription } = useGetCurrentSubscriptionQuery();
	const { isLoading: isLoadingPlans } = useGetPlansCatalogQuery();

	// ---------------------------
	// Hooks must be called unconditionally here
	// ---------------------------

	const isLoading = isLoadingSubscription || isLoadingPlans || isLoadingCredits;

	// Loading state
	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-64">
				<CircularProgress />
				<div className="ml-4 text-sm text-gray-600 dark:text-gray-300">Loading subscription data...</div>
			</div>
		);
	}

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const FeatureItem = ({ text }: { text: string }) => (
		<div className="flex items-start gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
			<img src="/images/icons/check-icon-green.svg" alt="" className="h-5 w-5" />
			<span className="text-sm text-gray-700 dark:text-gray-200">{text}</span>
		</div>
	);

	return (
		<div className="py-8">
			{/* ─── Current Plan ───────────────────────────── */}
			{currentSubscription?.subscription && (
				<div className="mb-12 text-center">
					<h2 className="text-2xl font-semibold mb-6">Current Plan</h2>

					<div className="max-w-2xl mx-auto">
						<div className="wh-box text-left">
							{Number(currentSubscription?.subscription?.addons?.length) > 0 && (
								<div className="flex justify-end mt-4">
									<Link to="/dashboard/subscription-plans" className="site-btn">
										Manage Add-ons
									</Link>
								</div>
							)}
							<div className="p-6 md:p-8 flex flex-col space-y-6">
								<div>
									<h3 className="text-xl font-semibold text-center mb-2">
										{currentSubscription.subscription.planName}
									</h3>
									<p className="text-center text-gray-500 dark:text-gray-400 text-sm">
										Active subscription details
									</p>
								</div>

								<div className="flex justify-between border-y border-gray-200 dark:border-gray-700 py-3">
									<span className="text-sm text-gray-700 dark:text-gray-300">
										Started on {formatDate(currentSubscription.subscription.window.start)}
									</span>
									<span className="text-sm text-gray-700 dark:text-gray-300">
										Expires on {formatDate(currentSubscription.subscription.window.end)}
									</span>
								</div>

								{/* Current Plan Features */}
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
									<FeatureItem
										text={`${currentSubscription.subscription.limits.agentLimit || 0} Premium AI Agent${
											currentSubscription.subscription.limits.agentLimit > 1 ? "s" : ""
										}`}
									/>
									<FeatureItem text="Access Integrations" />
									<FeatureItem
										text={`${
											currentSubscription.subscription.limits.creditsLimit?.toLocaleString() ||
											credits?.limit?.toLocaleString() ||
											"0"
										} Credits (Tasks ran)`}
									/>
									<FeatureItem text="Basic Support" />
									<FeatureItem
										text={`${currentSubscription.subscription.limits.templateLimit || "Unlimited"} Knowledge Templates`}
									/>
									{currentSubscription.subscription.features?.map((f: string, idx: number) => (
										<FeatureItem key={idx} text={f} />
									))}
								</div>
							</div>
						</div>

						<div className="flex flex-wrap justify-between mt-8 gap-3">
							<Link to="/dashboard/subscription-plans" className="site-btn flex-1">
								Upgrade
							</Link>
							<Link to="/dashboard/subscription-plans" className="site-btn flex-1">
								Add Add-ons
							</Link>
							<Link to="/dashboard/subscription-plans" className="site-btn sm:flex-1 w-full sm:w-auto">
								View Invoice History
							</Link>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default SubscriptionPage;
