import { useEffect } from "react";
import { Link } from "react-router-dom";

import { clearStoredIntentParams } from "@/utils/intentIdStorage";

export default function CheckoutCancelPage() {
	useEffect(() => {
		// Clear intentId from localStorage and URL when user reaches cancel page
		clearStoredIntentParams();
	}, []);

	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-2">Checkout cancelled</h1>
			<p className="text-gray-600 dark:text-gray-300 mb-6">
				No worries—your card wasn’t charged. You can try purchasing an add-on again anytime.
			</p>
			<div className="mt-8 space-x-3">
				<Link
					to="/dashboard"
					className="inline-flex items-center px-4 py-2 rounded-md bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-medium"
				>
					Go to Dashboard
				</Link>
				<Link
					to="/dashboard/subscription-plans"
					className="inline-flex items-center px-4 py-2 rounded-md bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-medium"
				>
					Back to Plans
				</Link>
			</div>
		</div>
	);
}
