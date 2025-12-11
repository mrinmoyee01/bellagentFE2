import { useState } from "react";

import { useGetCurrentSubscriptionQuery, useGetBillingTransactionsQuery } from "@/store/api/subscriptionApi";

const BillingTab = () => {
	const { data: currentSubscription } = useGetCurrentSubscriptionQuery();
	console.log("BillingTab render with subscription:", currentSubscription);

	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(undefined, {
		skip: !currentSubscription,
	});

	const pageSize = 10;
	const [page, setPage] = useState(1);

	const totalInvoices = billingTransactions?.length || 0;
	const totalPages = totalInvoices > 0 ? Math.ceil(totalInvoices / pageSize) : 1;

	// Ensure page is never out of range
	const currentPage = Math.min(page, totalPages);

	const currentInvoices = billingTransactions?.slice((currentPage - 1) * pageSize, currentPage * pageSize);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	return (
		<div className="space-y-8">
			{/* PAGE TITLE */}
			<div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Billing Info</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
					Manage your payment methods and view invoices.
				</p>
			</div>

			{/* RENEWAL DATE SECTION */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Renewal Date</h4>

				<div className="mt-4 text-sm text-gray-700 dark:text-gray-300 border p-3 rounded-lg bg-gray-50 dark:bg-neutral-800">
					{currentSubscription ? (
						<>
							Your next monthly payment for your{" "}
							<span className="font-semibold">{currentSubscription?.subscription.planName}</span> is
							scheduled for{" "}
							<span className="font-semibold">
								{formatDate(currentSubscription.subscription.window.start)} -{" "}
								{formatDate(currentSubscription.subscription.window.end)}
							</span>
						</>
					) : (
						"N/A"
					)}
				</div>
			</div>

			{/* PAYMENT METHOD SECTION */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Payment Method</h4>

				<div className="mt-4 flex items-center justify-between border p-4 rounded-lg">
					<div className="flex items-center gap-3">
						<img src="/images/card-visa.png" className="w-10 h-auto" />
						<div className="text-sm text-gray-700 dark:text-gray-300">
							Visa ending in 1234 <br />
							Expiry 08/2025
						</div>
					</div>

					<button className="site-btn border-btn gray v2">Edit</button>
				</div>
			</div>

			{/* INVOICE HISTORY SECTION */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Invoice History</h4>

				{/* Header Row */}
				<div className="grid grid-cols-4 bg-gray-50 dark:bg-neutral-800 border-b px-5 py-3 text-sm font-medium text-gray-600 dark:text-gray-300">
					<span>Invoice</span>
					<span>Billing date</span>
					<span>Amount</span>
					<span>Plan</span>
				</div>

				{/* Loading */}
				{isLoadingTransactions && <div className="py-6 text-center">Loading invoices…</div>}

				{/* Error */}
				{transactionsError && <div className="py-6 text-center text-red-500">Failed to load invoices</div>}

				{/* No Invoice */}
				{!isLoadingTransactions && billingTransactions?.length === 0 && (
					<div className="py-6 text-center text-gray-500">No invoices found.</div>
				)}

				{currentInvoices?.map((inv) => (
					<div className="grid grid-cols-4 px-5 py-4 border-b text-sm">
						<span className="text-blue-600 cursor-pointer font-medium hover:underline">
							Invoice #{inv.id}
						</span>

						<span>{formatDate(inv.created)}</span>

						<span>
							${inv.total.toFixed(2)} {inv.currency.toUpperCase()}
						</span>

						{/* <span>{currentInvoice.planName}</span> */}
					</div>
				))}

				{/* PAGINATION */}
				{billingTransactions && billingTransactions?.length > 0 && (
					<div className="flex items-center justify-between mt-4">
						<p className="text-sm text-gray-500 dark:text-gray-400">
							Page {currentPage} of {totalPages}
						</p>

						<div className="flex gap-3">
							<button
								className="site-btn border-btn gray"
								disabled={currentPage === 1}
								onClick={() => setPage((p) => Math.max(p - 1, 1))}
							>
								Previous
							</button>

							<button
								className="site-btn border-btn gray"
								disabled={currentPage === totalPages}
								onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
							>
								Next
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default BillingTab;
