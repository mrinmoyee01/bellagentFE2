import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from "@mui/material";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import {
	useGetCurrentSubscriptionQuery,
	useGetBillingTransactionsQuery,
	useGetSubscriberActiveAddonsQuery,
	useGetDefaultPaymentCardQuery,
	useUpdateCardSessionMutation,
	useConfirmCardUpdateMutation,
} from "@/store/api/subscriptionApi";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { envConfig } from "@/configs/env";

const BillingTab = () => {
	const [searchParams] = useSearchParams();
	const status = searchParams.get("pm_update");

	const { data: currentSubscription } = useGetCurrentSubscriptionQuery();
	const { data: activeAddons, isLoading: isLoadingAddons } = useGetSubscriberActiveAddonsQuery();
	const {
		data: defaultCard,
		isLoading: isLoadingDefaultCard,
		refetch: refetchDefaultCard,
	} = useGetDefaultPaymentCardQuery();

	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(undefined, {
		skip: !currentSubscription,
	});

	const [updateCardSession, { isLoading: isUpdatingCard }] = useUpdateCardSessionMutation();

	const [confirmCardUpdate] = useConfirmCardUpdateMutation();

	const baseUrl = `${envConfig.CURRENT_URL}/dashboard/profile?tab=billing`;

	const handleEditCard = async () => {
		try {
			const res = await updateCardSession({
				successUrl: `${baseUrl}&pm_update=success`,
				cancelUrl: `${baseUrl}&pm_update=cancel`,
			}).unwrap();

			if (res?.url) {
				window.location.href = res.url;
			}
		} catch (error) {
			console.error("Failed to create update session:", error);
		}
	};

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

	const { hasPermission } = usePermissions();
	const canViewBillingTab = hasPermission(PERMISSION_SLUGS.BILLING.VIEW);
	const canManageBillingTab = hasPermission(PERMISSION_SLUGS.BILLING.MANAGE);

	useEffect(() => {
		const fullUrl = window.location.href;

		const sessionMatch = fullUrl.match(/session_id=([^&]+)/);
		const extractedSessionId = sessionMatch ? sessionMatch[1] : null;

		if (!status) return;

		const handleStripeReturn = async () => {
			// SUCCESS
			if (status.includes("success") && extractedSessionId) {
				try {
					await confirmCardUpdate({ sessionId: extractedSessionId }).unwrap();
					await refetchDefaultCard();
					// toast.success("Payment method updated successfully.");
				} catch (err) {
					console.error(err);
					// toast.error("Failed to confirm card update.");
				}
			}

			// CANCEL
			if (status.includes("cancel")) {
				toast.info("Payment method update was cancelled.");
			}

			// Clean URL
			window.history.replaceState({}, "", "/dashboard/profile?tab=billing");
		};

		handleStripeReturn();
	}, [status]);

	if (!canViewBillingTab) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center max-w-md mx-auto p-6">
					<div className="mb-4">
						<svg
							className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={1.5}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
						</svg>
					</div>

					<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Restricted</h2>

					<p className="text-gray-600 dark:text-gray-400">
						You don't have the necessary permissions to access this page. Please contact your administrator.
					</p>
				</div>
			</div>
		);
	}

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

	const getCardLogo = (brand?: string) => {
		if (!brand) return "/images/icons/card-default.svg";

		const map: Record<string, string> = {
			visa: "/images/icons/visa-logo.svg",
			mastercard: "/images/icons/mastercard-logo.svg",
			amex: "/images/icons/amex-logo.svg",
			discover: "/images/icons/discover-logo.svg",
		};

		return map[brand.toLowerCase()] || "/images/icons/card-default.svg";
	};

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
							{/* 🔄 Loading State */}
							{isLoadingDefaultCard ? (
								<div className="text-gray-500">Loading payment method...</div>
							) : !defaultCard ? (
								/* ❌ No Card State */
								<div className="text-gray-500">No default payment method added.</div>
							) : (
								/* ✅ Card Present */
								<div className="flex flex-wrap items-center gap-4">
									<div className="inline-flex flex-col flex-1 gap-0.25 text-gray-600 dark:text-gray-400 text-sm leading-[18px] pl-18 relative min-h-10 mr-auto">
										<span className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] inline-flex justify-center items-center p-1 w-[58px] h-10 absolute top-1/2 left-0 transform -translate-y-1/2 dark:bg-gray-200">
											<img
												src={getCardLogo(defaultCard.brand)}
												alt={defaultCard.brand}
												className="w-auto h-auto max-w-full max-h-full"
											/>
										</span>

										<span className="text-gray-700 dark:text-gray-50 font-medium capitalize">
											{defaultCard.brand} ending in {defaultCard.last4}
										</span>

										<span>
											Expiry {String(defaultCard.exp_month).padStart(2, "0")}/
											{defaultCard.exp_year}
										</span>
									</div>

									{canManageBillingTab && (
										<button
											className="site-btn border-btn gray"
											onClick={handleEditCard}
											disabled={isUpdatingCard}
										>
											{isUpdatingCard ? "Redirecting..." : "Edit"}
										</button>
									)}
								</div>
							)}
						</div>
					</div>
				</div>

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
											onClick={() => setRenewalPage((p) => Math.min(p + 1, totalRenewalPages))}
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
	);
};

export default BillingTab;
