import { useState } from "react";
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from "@mui/material";
import { Loader2 } from "lucide-react";

import {
	useGetCurrentSubscriptionQuery,
	useGetBillingTransactionsQuery,
	useGetSubscriberActiveAddonsQuery,
} from "@/store/api/subscriptionApi";

const BillingTab = () => {
	const { data: currentSubscription } = useGetCurrentSubscriptionQuery();
	const { data: activeAddons } = useGetSubscriberActiveAddonsQuery();

	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(undefined, {
		skip: !currentSubscription,
	});

	const pageSize = 5;
	const [page, setPage] = useState(1);

	const totalInvoices = billingTransactions?.length || 0;
	const totalPages = totalInvoices > 0 ? Math.ceil(totalInvoices / pageSize) : 1;

	// Ensure page is never out of range
	const currentPage = Math.min(page, totalPages);

	const currentInvoices = billingTransactions?.slice((currentPage - 1) * pageSize, currentPage * pageSize);

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";

		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const subscription = currentSubscription?.subscription;

	const isTrial = subscription?.status === "trialing";

	return (
		<div className="space-y-6">
			{/* Page Title */}
			<div className="flex flex-col">
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Billing Info</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
					Manage your payment methods and view invoices
				</p>
			</div>

			<div className="mt-6">
				{/* PAYMENT METHOD SECTION */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-start w-full lg:w-[280px] xl:pt-3">
						<label className="field-label lg:!mb-0">Payment Method</label>
					</div>
					<div className="flex flex-col w-full lg:flex-1 xl:w-[calc(100%-280px)] lg:pl-6">
						<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] py-3 px-3 text-gray-700 text-sm leading-[18px] w-full">
							<div className="flex flex-wrap items-center gap-4">
								<div className="inline-flex flex-col flex-1 gap-0.25 text-gray-600 dark:text-gray-400 text-sm leading-[18px] pl-18 relative min-h-10 mr-auto">
									<span className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] inline-flex justify-center items-center p-1 w-[58px] h-10 absolute top-1/2 left-0 transform -translate-y-1/2 dark:bg-gray-200">
										<img
											src="/images/icons/visa-logo.svg"
											alt=""
											className="w-auto h-auto max-w-full max-h-full"
										/>
									</span>
									<span className="text-gray-700 dark:text-gray-50 font-medium">
										Visa ending in 1234
									</span>
									<span>Expiry 06/2025</span>
								</div>
								<button className="site-btn border-btn gray">Edit</button>
							</div>
						</div>
					</div>
				</div>

				{/* UPCOMING RENEWALS SECTION */}
				<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-start w-full xl:w-[280px] xl:pt-3">
						<label className="field-label xl:!mb-0">Upcoming Renewals</label>
					</div>
					<div className="flex flex-col w-full xl:flex-1 xl:w-[calc(100%-280px)] xl:pl-6">
						<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] overflow-auto">
							<TableContainer>
								<Table className="default v3 mobile-view">
									<TableHead>
										<TableRow>
											<TableCell>Subscription</TableCell>
											<TableCell>Renewal Date</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{/* Loading */}
										{/* {isLoadingTransactions && (
											<TableRow>
												<TableCell
													colSpan={3}
													className="!align-middle text-center py-10 text-gray-500 dark:text-gray-400"
												>
													<Loader2 className="w-6 h-6 mx-auto animate-spin text-brand-600" />{" "}
													Loading...
												</TableCell>
											</TableRow>
										)} */}
										<TableRow>
											<TableCell data-th={`Subscription: `}>
												<span className="font-medium">
													Starter Plan (Jan 1, 2026 → Dec 31, 2026)
												</span>
											</TableCell>

											<TableCell data-th={`Billing Date: `}>
												<span className="text-nowrap font-normal">December 31, 2026</span>
											</TableCell>
										</TableRow>
										<TableRow>
											<TableCell data-th={`Subscription: `}>
												<span className="font-medium">Team Seat Add-on (5 seats)</span>
											</TableCell>

											<TableCell data-th={`Billing Date: `}>
												<span className="text-nowrap font-normal">March 15, 2026</span>
											</TableCell>
										</TableRow>
										<TableRow>
											<TableCell data-th={`Subscription: `}>
												<span className="font-medium">Credit Pack (1,000 credits)</span>
											</TableCell>

											<TableCell data-th={`Billing Date: `}>
												<span className="text-nowrap font-normal">April 1, 2026</span>
											</TableCell>
										</TableRow>

										{/* No Invoice */}
										{/* {!isLoadingTransactions && billingTransactions?.length === 0 && (
											<TableRow>
												<TableCell colSpan={4}>
													<span className="block w-full text-center py-6 text-gray-600 dark:text-gray-400 font-semibold">
														No data found
													</span>
												</TableCell>
											</TableRow>
										)} */}
									</TableBody>
								</Table>
							</TableContainer>
						</div>
					</div>
				</div>

				{/* RENEWAL DATE SECTION */}
				<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full lg:w-[180px] xl:w-[280px] lg:pt-3">
						<label className="field-label lg:!mb-0">Renewel Date</label>
					</div>
					<div className="flex flex-col gap-4 w-full xl:flex-1 lg:w-[calc(100%-180px)] xl:w-[calc(100%-280px)] lg:pl-6">
						<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] py-3 px-3 text-gray-700 dark:text-gray-100 text-sm leading-[18px] w-full">
							{!currentSubscription ? (
								"N/A"
							) : isTrial ? (
								<>
									<span className="font-semibold">Free trial active</span> — Your{" "}
									<span className="font-bold">{subscription.planName}</span> trial ends on{" "}
									<span className="font-bold">{formatDate(subscription.trial.end as string)}</span>.
									Monthly billing will start after your trial ends.
								</>
							) : (
								<>
									Your current{" "}
									{/* <span className="font-bold">{subscription?.planName}</span>{" "} */}
									billing period is{" "}
									<span className="font-bold">
										{formatDate(subscription?.window?.start)} –{" "}
										{formatDate(subscription?.window?.end)}
									</span>
									. The next payment will be reflected after{" "}
									<span className="font-bold">{formatDate(subscription?.window?.end)}</span>.
								</>
							)}
						</div>
						{/* <div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] py-3 px-3 text-gray-700 text-sm leading-[18px] w-full">
							Your next monthly payment for your <span className="font-bold">(1) Agent Add-on</span> is
							scheduled for <span className="font-bold">December 12, 2025</span>
						</div> */}

						{activeAddons
							?.filter((a) => a.nextRenewalDate) // keep credit pack if you want to show
							.map((addon) => {
								const readableName =
									addon.name === "Extra Agent"
										? "Agent Add-on"
										: addon.name === "Additional User Seat"
											? "Team Seat Add-on"
											: addon.name.startsWith("Credit Pack")
												? "Credit Pack"
												: addon.name;

								return (
									<div
										key={addon.id}
										className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] py-3 px-3 text-gray-700 dark:text-gray-100 text-sm leading-[18px] w-full"
									>
										Your next monthly payment for your{" "}
										<span className="font-bold">
											({addon.quantity}) {readableName}
										</span>{" "}
										is scheduled for{" "}
										<span className="font-bold">
											{addon.nextRenewalDate ? formatDate(addon.nextRenewalDate) : "N/A"}
										</span>
									</div>
								);
							})}
					</div>
				</div>

				{/* INVOICE HISTORY SECTION */}
				<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-start w-full xl:w-[280px] xl:pt-3">
						<label className="field-label xl:!mb-0">Invoice History</label>
					</div>
					<div className="flex flex-col w-full xl:flex-1 xl:w-[calc(100%-280px)] xl:pl-6">
						<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] overflow-auto">
							<TableContainer>
								<Table className="default v3 mobile-view no-vertical-border">
									<TableHead>
										<TableRow>
											<TableCell>Invoice</TableCell>
											<TableCell>Billing Date</TableCell>
											<TableCell>Amount</TableCell>
											{/* <TableCell>Plan</TableCell> */}
										</TableRow>
									</TableHead>
									<TableBody>
										{/* Loading */}
										{isLoadingTransactions && (
											<TableRow>
												<TableCell
													colSpan={3}
													className="!align-middle text-center py-10 text-gray-500 dark:text-gray-400"
												>
													<Loader2 className="w-6 h-6 mx-auto animate-spin text-brand-600" />{" "}
													Loading...
												</TableCell>
											</TableRow>
										)}

										{/* Error */}
										{transactionsError && (
											<TableRow>
												<TableCell
													colSpan={3}
													className="!align-middle text-center py-10 text-gray-500 dark:text-gray-400"
												>
													<div className="block py-2 text-center text-red-500">
														Failed to load invoices
													</div>
												</TableCell>
											</TableRow>
										)}

										{currentInvoices?.map((inv, index) => (
											<TableRow key={index}>
												<TableCell>
													<span className="font-medium">Invoice #{inv.id}</span>
												</TableCell>

												<TableCell data-th={`Billing Date: `}>
													<span className="text-nowrap font-normal">
														{formatDate(inv.created)}
													</span>
												</TableCell>

												<TableCell data-th={`Amount: `}>
													<span className="text-nowrap font-normal">
														${(inv.total / 100).toFixed(2)} {inv.currency.toUpperCase()}
													</span>
												</TableCell>

												{/* <TableCell>{currentInvoice.planName}</TableCell> */}
											</TableRow>
										))}

										{/* No Invoice */}
										{!isLoadingTransactions && billingTransactions?.length === 0 && (
											<TableRow>
												<TableCell colSpan={4}>
													<span className="block w-full text-center py-6 text-gray-600 dark:text-gray-400 font-semibold">
														No data found
													</span>
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>
							</TableContainer>
							{/* PAGINATION */}
							{billingTransactions && billingTransactions?.length > 0 && (
								<div className="flex items-center justify-between px-4 py-3 border-t border-t-[#E9EAEB] dark:border-t-gray-600">
									<p className="text-sm text-gray-500 dark:text-gray-400">
										Page {currentPage} of {totalPages}
									</p>

									<div className="flex gap-3">
										<button
											className="site-btn sm border-btn gray"
											disabled={currentPage === 1}
											onClick={() => setPage((p) => Math.max(p - 1, 1))}
										>
											Previous
										</button>

										<button
											className="site-btn sm border-btn gray"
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
				</div>
			</div>
		</div>
	);
};

export default BillingTab;
