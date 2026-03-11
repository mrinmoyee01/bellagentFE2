// import { useState } from "react";
import React, { useState } from "react";
import {
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Tooltip,
	Dialog,
	DialogContent,
} from "@mui/material";
import { Loader2 } from "lucide-react";

import {
	useGetCurrentSubscriptionQuery,
	useGetBillingTransactionsQuery,
	useGetSubscriberActiveAddonsQuery,
} from "@/store/api/subscriptionApi";

const BillingTab = () => {
	const { data: currentSubscription } = useGetCurrentSubscriptionQuery();
	const { data: activeAddons, isLoading: isLoadingAddons } = useGetSubscriberActiveAddonsQuery();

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

	const renewalPageSize = 5;
	const [renewalPage, setRenewalPage] = useState(1);

	const subscription = currentSubscription?.subscription;
	const isTrial = subscription?.status === "trialing";

	// ---------- Build Combined Rows ----------
	const renewalRows = [] as {
		id: string;
		name: string;
		renewalDate?: string | null;
	}[];

	// Add subscription row
	if (subscription) {
		renewalRows.push({
			id: "subscription",
			name: isTrial
				? `Trial Plan (${subscription?.trial?.start ? formatDate(subscription.trial.start) : "-"} → ${
						subscription?.trial?.end ? formatDate(subscription.trial.end) : "-"
					})`
				: `${subscription?.planName} (${formatDate(
						subscription?.window?.start
					)} → ${formatDate(subscription?.window?.end)})`,
			renewalDate: isTrial ? subscription?.trial?.end : subscription?.window?.end,
		});
	}

	// Add addons
	activeAddons
		?.filter((a) => a.nextRenewalDate)
		.forEach((addon) => {
			const readableName =
				addon.name === "Extra Agent"
					? "Agent Add-on"
					: addon.name === "Additional User Seat"
						? "Team Seat Add-on"
						: addon.name.startsWith("Credit Pack")
							? "Credit Pack"
							: addon.name;

			renewalRows.push({
				id: addon.id,
				name: `${readableName} (${addon.quantity}${readableName === "Team Seat Add-on" ? " seats" : ""})`,
				renewalDate: addon.nextRenewalDate,
			});
		});

	// ---------- Pagination ----------
	const totalRenewalPages = renewalRows.length > 0 ? Math.ceil(renewalRows.length / renewalPageSize) : 1;

	const currentRenewalPage = Math.min(renewalPage, totalRenewalPages);

	const currentRenewalRows = renewalRows.slice(
		(currentRenewalPage - 1) * renewalPageSize,
		currentRenewalPage * renewalPageSize
	);

	// =====  DIALOG =====
	const [open, setOpen] = React.useState(false);

	const editModalOpen = () => setOpen(true);
	const editModalClose = () => setOpen(false);

	return (
		<>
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
					{/* <div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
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
				</div> */}

					{/* UPCOMING RENEWALS SECTION */}
					<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-start w-full xl:w-[280px] xl:pt-3">
							<label className="field-label xl:!mb-0">Upcoming Renewals</label>
						</div>
						<div className="flex flex-col w-full xl:flex-1 xl:w-[calc(100%-280px)] xl:pl-6">
							<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] dark:bg-gray-800 overflow-auto">
								<TableContainer>
									<Table className="default v3 mobile-view no-vertical-border">
										<TableHead>
											<TableRow>
												<TableCell>Subscription</TableCell>
												<TableCell>Renewal Date</TableCell>
												<TableCell>Actions</TableCell>
											</TableRow>
										</TableHead>
										<TableBody>
											{/* Loading */}
											{isLoadingAddons && (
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
											{currentRenewalRows.map((row) => (
												<TableRow key={row.id}>
													<TableCell data-th="Subscription:">
														<span className="font-medium text-gray-900 dark:text-white">
															{row.name}
														</span>
													</TableCell>

													<TableCell data-th="Renewal Date:">
														<span className="text-nowrap font-normal">
															{row.renewalDate ? formatDate(row.renewalDate) : "-"}
														</span>
													</TableCell>
													{/* Actions */}
													<TableCell className="!align-middle">
														<div className="flex items-center gap-1">
															<Tooltip title="Configure">
																<button className="icon-btn-2" onClick={editModalOpen}>
																	<img
																		src="/images/icons/edit-icon-4.svg"
																		alt="Configure"
																	/>
																</button>
															</Tooltip>
														</div>
													</TableCell>
												</TableRow>
											))}

											{renewalRows.length === 0 && (
												<TableRow>
													<TableCell colSpan={2}>
														<span className="block w-full text-center py-6 text-gray-600 dark:text-gray-400 font-semibold">
															No data found
														</span>
													</TableCell>
												</TableRow>
											)}
										</TableBody>
									</Table>
								</TableContainer>
								{renewalRows.length > 0 && (
									<div className="flex items-center justify-between px-4 py-3 border-t border-t-[#E9EAEB] dark:border-t-gray-600">
										<p className="text-sm text-gray-500 dark:text-gray-400">
											Page {currentRenewalPage} of {totalRenewalPages}
										</p>

										<div className="flex gap-3">
											<button
												className="site-btn sm border-btn gray"
												disabled={currentRenewalPage === 1}
												onClick={() => setRenewalPage((p) => Math.max(p - 1, 1))}
											>
												Previous
											</button>

											<button
												className="site-btn sm border-btn gray"
												disabled={currentRenewalPage === totalRenewalPages}
												onClick={() =>
													setRenewalPage((p) => Math.min(p + 1, totalRenewalPages))
												}
											>
												Next
											</button>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>

					{/* INVOICE HISTORY SECTION */}
					<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-start w-full xl:w-[280px] xl:pt-3">
							<label className="field-label xl:!mb-0">Invoice History</label>
						</div>
						<div className="flex flex-col w-full xl:flex-1 xl:w-[calc(100%-280px)] xl:pl-6">
							<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] dark:bg-gray-800 overflow-auto">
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
														<span className="font-medium text-gray-900 dark:text-white">
															Invoice #{inv.id}
														</span>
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

			{/* =====  DIALOG ===== */}
			<Dialog
				open={open}
				onClose={editModalClose} // backdrop click / ESC e close korbe
				aria-labelledby="dialog-title"
			>
				{/* <DialogTitle id="dialog-title">Dialog Title</DialogTitle> */}

				<DialogContent>
					<p>This is the content inside the dialog.</p>
				</DialogContent>

				{/* <DialogActions>
			<Button onClick={handleClose}>Cancel</Button>
			<Button onClick={() => alert("Confirmed!")}>Confirm</Button>
			</DialogActions> */}
			</Dialog>
		</>
	);
};

export default BillingTab;
