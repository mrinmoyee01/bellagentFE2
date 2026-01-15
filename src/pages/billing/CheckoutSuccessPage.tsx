import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { subscriptionApi, useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { clearStoredIntentParams } from "@/utils/intentIdStorage";
import type { RootState } from "@/store/store";
import { USER_ROLES } from "@/helpers/constants";
import { pagePaths } from "@/configs/pagePaths";

export default function CheckoutSuccessPage() {
	const dispatch = useDispatch();
	// COMMENTED: subscription/usage API temporarily disabled
	// const { data: usage, refetch, isFetching } = useGetUsageQuery();
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);
	const isSubscriber = user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER;

	const {
		data: subscription,
		refetch: refetchSubscription,
		isFetching: isSubscriptionFetching,
	} = useGetCurrentSubscriptionQuery(undefined, {
		skip: !isSubscriber || !sliceToken,
	});
	const [subscriptionChecked, setSubscriptionChecked] = useState(false);

	useEffect(() => {
		const checkSubscriptionStatus = async () => {
			try {
				// First, invalidate and refetch subscription to get latest status
				dispatch(subscriptionApi.util.invalidateTags(["Subscription"]));
				await refetchSubscription();

				// COMMENTED: subscription/usage API temporarily disabled
				// Also invalidate & refetch usage so header shows fresh numbers
				// dispatch(subscriptionApi.util.invalidateTags(["SubscriptionUsage"]));
				// refetch();

				// Mark that we've checked subscription status
				setSubscriptionChecked(true);

				// Clear intentId from localStorage and URL only after we've confirmed subscription status
				clearStoredIntentParams();
			} catch (error) {
				console.error("CheckoutSuccessPage - Error checking subscription status:", error);
				// Clear intentId even on error to prevent infinite loops
				clearStoredIntentParams();
				setSubscriptionChecked(true);
			}
		};

		// Only run once when component mounts
		if (!subscriptionChecked) {
			checkSubscriptionStatus();
		}
	}, [dispatch, refetchSubscription, subscriptionChecked]);

	// COMMENTED: subscription/usage API temporarily disabled
	// const used = usage?.credits?.used ?? 0;
	// const limit = usage?.credits?.max ?? 0;

	const isLoading = isSubscriptionFetching || !subscriptionChecked;

	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-2">Payment successful 🎉</h1>
			<p className="text-gray-600 dark:text-gray-300 mb-6">
				Your subscription has been updated successfully. We've refreshed your account information.
			</p>

			{isLoading && (
				<div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
					<div className="flex items-center">
						<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
						<span className="text-blue-600 dark:text-blue-400">Updating subscription status...</span>
					</div>
				</div>
			)}

			{subscription && (
				<div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 mb-4">
					<div className="text-sm text-gray-500 dark:text-gray-400">Subscription Status</div>
					<div className="text-lg font-semibold">
						{subscription?.subscription
							? `${subscription.subscription.planName} – ${
									subscription.subscription.status.charAt(0).toUpperCase() +
									subscription.subscription.status.slice(1)
								}`
							: "No subscription"}
					</div>
				</div>
			)}

			{/* COMMENTED: subscription/usage API temporarily disabled */}
			{/* <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400">Credits</div>
                <div className="text-lg font-semibold">
                    {isLoading ? "Updating…" : `${used.toLocaleString()} / ${limit.toLocaleString()}`}
                </div>
            </div> */}

			<div className="mt-8">
				<Link
					to={pagePaths.profile.index}
					className="inline-flex items-center px-4 py-2 rounded-md bg-[#5FC859] text-white font-medium"
				>
					{"View Profile"}
				</Link>
			</div>
		</div>
	);
}
