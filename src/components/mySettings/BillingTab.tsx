// import { useState } from "react";
import React, { useEffect, useState } from "react";
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Tooltip } from "@mui/material";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";

import ConfigureRenewalModal from "../renewal/ConfigureRenewalModal";
import ConfirmTurnOffModal from "../renewal/ConfirmTurnOffModal";

import {
	useGetCurrentSubscriptionQuery,
	useGetBillingTransactionsQuery,
	useGetSubscriberActiveAddonsQuery,
	useGetDefaultPaymentCardQuery,
	useUpdateCardSessionMutation,
	useConfirmCardUpdateMutation,
	type DefaultCardResponse,
	useCancelSubscriptionMutation,
	useCancelAddonsMutation,
} from "@/store/api/subscriptionApi";
import { envConfig } from "@/configs/env";

// ---------- Build Combined Rows ----------

export type RenewalRow = {
	id: string;
	name: string;
	renewalDate?: string | null;
	isBasePlan: boolean;
};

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

	const subscription = currentSubscription?.subscription;
	const isTrial = subscription?.planKey === "free";
	const queryArg = isTrial ? skipToken : undefined;

	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(queryArg);

	const [updateCardSession, { isLoading: isUpdatingCard }] = useUpdateCardSessionMutation();

	const [confirmCardUpdate] = useConfirmCardUpdateMutation();

	const [cancelSubscription] = useCancelSubscriptionMutation();
	const [cancelAddons] = useCancelAddonsMutation();

	// Renewal releted State

	const [selectedRenewalInfo, setSelectedRenewalInfo] = useState<RenewalRow | null>(null);
	const [renewalDetails, setRenewalDetails] = useState<any>(null);

	// end Renewal code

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

	const renewalRows: RenewalRow[] = [];

	// Add subscription row
	if (subscription) {
		renewalRows.push({
			id: subscription.id,
			name: `${subscription?.planName} (${formatDate(
				subscription?.window?.start
			)} → ${formatDate(subscription?.window?.end)})`,
			renewalDate: subscription?.window?.end,
			isBasePlan: true,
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
				isBasePlan: false,
			});
		});

	// ---------- Pagination ----------
	const totalRenewalPages = renewalRows.length > 0 ? Math.ceil(renewalRows.length / renewalPageSize) : 1;

	const currentRenewalPage = Math.min(renewalPage, totalRenewalPages);

	const currentRenewalRows = renewalRows.slice(
		(currentRenewalPage - 1) * renewalPageSize,
		currentRenewalPage * renewalPageSize
	);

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

	// =====  DIALOG =====
	const [openRenewal, setOpenRenewal] = React.useState(false);
	const [confirmOpen, setConfirmOpen] = useState(false);

	const editModalClose = () => setOpenRenewal(false);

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

	const isValidCard =
		defaultCard && defaultCard.last4 && defaultCard.brand && defaultCard.exp_month && defaultCard.exp_year;

	return (
		<>
			<div className="space-y-6">
				{/* Page Title */}
				<div className="flex flex-col">
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Billing Info</h3>
					{!isTrial && (
						<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
							Manage your payment methods and view invoices
						</p>
					)}
				</div>

				<div className="mt-6">
					{/* PAYMENT METHOD SECTION */}
					{!isTrial && (
						<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
							<div className="flex flex-col justify-start w-full lg:w-[280px] xl:pt-3">
								<label className="field-label lg:!mb-0">Payment Method</label>
							</div>
							<div className="flex flex-col w-full lg:flex-1 xl:w-[calc(100%-280px)] lg:pl-6">
								<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[6px] py-3 px-3 text-gray-700 text-sm leading-[18px] w-full">
									<div className="flex flex-wrap items-center gap-4">
										{/* LEFT SIDE */}
										{isLoadingDefaultCard ? (
											<div className="text-gray-500">Loading payment method...</div>
										) : !isValidCard ? (
											<div className="text-gray-500">No default payment method added.</div>
										) : (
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
										)}

										<button
											className="site-btn border-btn gray"
											onClick={handleEditCard}
											disabled={isUpdatingCard}
										>
											{isUpdatingCard ? "Redirecting..." : "Edit"}
										</button>
									</div>
								</div>
							</div>
						</div>
					)}

					{/* UPCOMING RENEWALS SECTION */}
					<div className="flex flex-wrap items-start border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-start w-full xl:w-[280px] xl:pt-3">
							<label className="field-label xl:!mb-0">Subscriptions</label>
						</div>
						<div className="flex flex-col w-full xl:flex-1 xl:w-[calc(100%-280px)] xl:pl-6">
							<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] dark:bg-gray-800 overflow-auto">
								<TableContainer>
									<Table className="default v3 mobile-view no-vertical-border">
										<TableHead>
											<TableRow>
												<TableCell>Subscription</TableCell>
												<TableCell>Renewal Date</TableCell>
												{!isTrial && <TableCell>Actions</TableCell>}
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
															Ends on{""}{" "}
															{row.renewalDate ? formatDate(row.renewalDate) : "-"}
														</span>
													</TableCell>
													{/* Actions */}
													{!isTrial && (
														<TableCell className="!align-middle">
															<div className="flex items-center gap-1">
																<Tooltip title="Configure">
																	<button
																		className="icon-btn-2"
																		onClick={() => {
																			setSelectedRenewalInfo(row);
																			setOpenRenewal(true);
																		}}
																	>
																		<img
																			src="/images/icons/edit-icon-4.svg"
																			alt="Configure"
																		/>
																	</button>
																</Tooltip>
															</div>
														</TableCell>
													)}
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
								{renewalRows.length > 0 && !isTrial && (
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
					{!isTrial && (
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
																${(inv.total / 100).toFixed(2)}{" "}
																{inv.currency.toUpperCase()}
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
					)}
				</div>
			</div>

			{/* =====  DIALOG - 1 ===== */}

			<ConfigureRenewalModal
				key={selectedRenewalInfo?.id}
				open={openRenewal}
				renewalInfo={selectedRenewalInfo}
				defaultCard={defaultCard as DefaultCardResponse}
				onClose={editModalClose}
				onSave={(details) => {
					setRenewalDetails(details);
					setOpenRenewal(false);
					setConfirmOpen(true);
				}}
			/>

			{/* =====  DIALOG - 2 ===== */}

			{confirmOpen && renewalDetails && (
				<ConfirmTurnOffModal
					open={confirmOpen}
					renewalInfo={selectedRenewalInfo}
					renewalDetails={renewalDetails}
					onClose={() => setConfirmOpen(false)}
					onConfirm={async () => {
						try {
							if (selectedRenewalInfo?.isBasePlan) {
								await cancelSubscription().unwrap();
							} else if (selectedRenewalInfo?.id) {
								await cancelAddons({
									addOnIds: [selectedRenewalInfo.id],
								}).unwrap();
							}

							// ✅ banner message set
							sessionStorage.setItem(
								"billingSuccessMessage",
								"Auto-renew has been successfully turned off."
							);

							sessionStorage.removeItem("billingBannerClosed");

							// ✅ banner trigger without reload
							window.dispatchEvent(new Event("billing-banner-update"));
							setConfirmOpen(false);
						} catch (error) {
							// toast.error("Failed to cancel renewal");
							console.error(error);
						}
					}}
				/>
			)}

			{/* =====  DIALOG - 3 ===== */}
			{/* <Dialog
				open={confirm2Open}
				onClose={() => setConfirm2Open(false)}
				aria-labelledby="dialog-title"
				PaperProps={{
					sx: {
						width: "100%",
						maxWidth: "544px",
						borderRadius: "10px",
					},
				}}
			>
				<DialogTitle className="">
					<div className="relative pr-10">
						<div className="configure-text !py-0 !gap-1.5">
							<h6>Configure Add-On Renewal</h6>
							<p>Review and update your add-on renewal settings.</p>
						</div>
						<IconButton
							onClick={() => setConfirm2Open(false)}
							aria-label="close"
							className="!absolute -top-2 -right-1"
						>
							<CloseIcon />
						</IconButton>
					</div>
				</DialogTitle>

				<DialogContent className="!pb-0">
					<div className="configure-text">
						<h6>Renewal Details</h6>
						<p>
							<strong>Add-on:</strong> 5 Additional Seats
						</p>
						<p>
							<strong>Next Payment Date:</strong> March 15, 2026
						</p>
						<p>
							<strong>Amount:</strong> USD $50.00
						</p>
						<p>
							<strong>Payment Method:</strong> Default Visa •••• 1234
						</p>
					</div>
					<div className="configure-text with-border">
						<p>
							<strong>Auto-Renew</strong>
						</p>
						<div className="flex items-start gap-4 ">
							<p>Keep this renewal active to avoid interruption</p>
							<Switch defaultChecked className="md-circle ml-auto" />
						</div>
					</div>
				</DialogContent>

				<DialogActions className="!py-5">
					<div className="flex flex-wrap justify-center sm:justify-end gap-3">
						<button className="site-btn border-btn md gray" onClick={() => setConfirm2Open(false)}>
							Cancel
						</button>
						<button
							className="site-btn md"
							onClick={() => {
								setConfirm2Open(false);
								setConfirm3Open(true);
							}}
						>
							Save Changes
						</button>
					</div>
				</DialogActions>
			</Dialog> */}

			{/* =====  DIALOG - 4 ===== */}
			{/* <Dialog
				open={confirm3Open}
				onClose={() => setConfirm3Open(false)}
				aria-labelledby="dialog-title"
				PaperProps={{
					sx: {
						width: "100%",
						maxWidth: "544px",
						borderRadius: "10px",
					},
				}}
			>
				<DialogTitle className="">
					<div className="relative pr-10">
						<div className="configure-text !py-0 !gap-1.5">
							<h6>Turn off auto-renew?</h6>
							<p>
								If you proceed, this renewal will not be charged on <strong>March 15, 2026.</strong>
							</p>
						</div>
						<IconButton
							onClick={() => setConfirm2Open(false)}
							aria-label="close"
							className="!absolute -top-2 -right-1"
						>
							<CloseIcon />
						</IconButton>
					</div>
				</DialogTitle>

				<DialogContent className="!pb-0">
					<div className="configure-text">
						<p>
							Access will end on <strong>March 15, 2026.</strong>
						</p>
					</div>
					<div className="configure-text">
						<p>To avoid disruption to your team and workflows, keep auto-renew enabled.</p>
					</div>
				</DialogContent>

				<DialogActions className="!py-5">
					<div className="flex flex-wrap justify-center sm:justify-end gap-3">
						<button className="site-btn border-btn md gray" onClick={() => setConfirm3Open(false)}>
							Keep Auto-Renew On
						</button>
						<button className="site-btn md" onClick={() => setConfirm3Open(false)}>
							Confirm Turn Off
						</button>
					</div>
				</DialogActions>
			</Dialog> */}
		</>
	);
};

export default BillingTab;
