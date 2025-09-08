import * as React from "react";
import {
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Menu,
	MenuItem,
	Pagination,
	Select,
	FormControl,
	InputLabel,
} from "@mui/material";

import { usePermissions } from "@/hooks/usePermissions";
import { useGetUsersWithSubscriptionsQuery } from "@/store/api/userApi";

/**
 * AdminUserSubscriptionPage
 *
 * - Fetches users with subscription data using useGetUsersWithSubscriptionsQuery
 * - Implements pagination (page and pageSize)
 * - Preserves the existing design/layout
 *
 * Notes:
 * - All inline comments are in English.
 * - UI text remains consistent with original component.
 */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const LIMIT_OPTIONS = [5, 10, 20, 50];

const AdminUserSubscriptionPage: React.FC = () => {
	// Permissions
	const { getResourcePermissions } = usePermissions();
	const userSubscriptionPermissions = getResourcePermissions("user-subscriptions");

	// Pagination state
	const [page, setPage] = React.useState<number>(DEFAULT_PAGE);
	const [limit, setLimit] = React.useState<number>(DEFAULT_LIMIT);

	// For row action menu
	const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
	const [selectedUserId, setSelectedUserId] = React.useState<string | null>(null);
	const open = Boolean(anchorEl);

	// Fetch users with subscriptions
	const { data, isLoading, isFetching } = useGetUsersWithSubscriptionsQuery(
		{ page, limit },
		{
			// keep cached results a little while; refetch on arg change automatically
			refetchOnMountOrArgChange: true,
		}
	);

	// If user doesn't have view permission, show Access Denied UI (keeps original design)
	if (!userSubscriptionPermissions.canView) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center">
					<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg
							className="w-8 h-8 text-red-600 dark:text-red-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
						</svg>
					</div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
					<p className="text-sm text-gray-600 dark:text-gray-400">
						You don&apos;t have permission to view user subscriptions.
					</p>
				</div>
			</div>
		);
	}

	// Helper: format date to readable form
	const formatDate = (iso?: string | null) => {
		if (!iso) return "-";
		try {
			const d = new Date(iso);
			// Use en-GB style like "10 Sep 2025"
			return d.toLocaleDateString("en-GB", {
				day: "2-digit",
				month: "short",
				year: "numeric",
			});
		} catch {
			return iso;
		}
	};

	// Menu handlers
	const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>, userId: string) => {
		setAnchorEl(event.currentTarget);
		setSelectedUserId(userId);
	};
	const handleClose = () => {
		setAnchorEl(null);
		setSelectedUserId(null);
	};

	// Pagination handlers
	const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
		setPage(value);
		// scroll to top of table (optional)
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const handleLimitChange = (event: any) => {
		const newLimit = Number(event.target.value);
		setLimit(newLimit);
		// reset to first page when page size changed
		setPage(1);
	};

	// Derived data
	const users: any[] = data?.data ?? []; // data shape: { data: [...], pagination: {...} }
	const pagination = data?.pagination ?? { total: 0, page: page, limit: limit, totalPages: 0 };

	return (
		<>
			<div className="flex flex-wrap gap-3 items-center pb-4">
				<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">
					Subscription &amp; Billing
				</h2>
			</div>

			<div className="wh-box mt-4">
				{/* Top controls: simple info + page size selector */}
				<div className="flex items-center justify-between mb-3">
					<div className="text-sm text-gray-600 dark:text-gray-400">
						{isLoading || isFetching ? "Loading subscriptions..." : `Total: ${pagination.total ?? 0}`}
					</div>

					<div className="flex items-center gap-3">
						<FormControl size="small" variant="standard" className="min-w-[120px]">
							<InputLabel id="limit-select-label">Rows</InputLabel>
							<Select
								labelId="limit-select-label"
								value={String(limit)}
								onChange={handleLimitChange}
								label="Rows"
								/* keep MUI default styling; tailwind wrapper handles space */
							>
								{LIMIT_OPTIONS.map((opt) => (
									<MenuItem key={opt} value={String(opt)}>
										{opt}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</div>
				</div>

				<TableContainer>
					<Table>
						<TableHead>
							<TableRow>
								<TableCell>Sr No.</TableCell>
								<TableCell>User name</TableCell>
								<TableCell>Email ID</TableCell>
								<TableCell>Plan name</TableCell>
								<TableCell>Start Date</TableCell>
								<TableCell>End Date</TableCell>
								<TableCell>Status</TableCell>
								<TableCell>Action</TableCell>
							</TableRow>
						</TableHead>

						<TableBody>
							{/* Loading or empty state */}
							{(isLoading || isFetching) && (
								<TableRow>
									<TableCell colSpan={8} className="!align-middle text-center py-8">
										Loading...
									</TableCell>
								</TableRow>
							)}

							{!isLoading && !isFetching && users.length === 0 && (
								<TableRow>
									<TableCell colSpan={8} className="!align-middle text-center py-8">
										No subscriptions found.
									</TableCell>
								</TableRow>
							)}

							{/* Rows */}
							{users.map((u: any, index: number) => {
								const srNo = (pagination.page - 1) * pagination.limit + index + 1;
								const fullName =
									u?.user_metadata?.full_name ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.user_metadata?.fullName ??
									u?.email ??
									"-";
								// some records might have different metadata keys, try a few fallbacks
								const email = u?.email ?? u?.user_metadata?.email ?? "-";
								const subscription = u?.subscription;
								const planName = subscription?.planName ?? subscription?.plan_key ?? "-";
								const startDate = subscription?.periodStart ?? subscription?.billingCycleStart ?? null;
								const endDate = subscription?.periodEnd ?? subscription?.billingCycleEnd ?? null;
								const status = subscription?.status ? subscription.status : "Not Active";

								return (
									<TableRow key={u.id || srNo}>
										<TableCell className="!align-middle">
											{srNo.toString().padStart(2, "0")}
										</TableCell>
										<TableCell className="!align-middle">{fullName}</TableCell>
										<TableCell className="!align-middle">{email}</TableCell>
										<TableCell className="!align-middle">{planName}</TableCell>
										<TableCell className="!align-middle">{formatDate(startDate)}</TableCell>
										<TableCell className="!align-middle">{formatDate(endDate)}</TableCell>
										<TableCell className="!align-middle">
											<span
												className={`inline-flex items-center font-semibold ${
													status.toLowerCase() === "active" ||
													status.toLowerCase() === "trialing"
														? "text-success-500"
														: "text-error-500"
												}`}
											>
												{status}
											</span>
										</TableCell>
										<TableCell>
											{userSubscriptionPermissions.canView && (
												<>
													<button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
														onClick={(e) => userDropdownClick(e, u.id)}
														aria-controls={open ? "basic-menu" : undefined}
														aria-haspopup="true"
														aria-expanded={open ? "true" : undefined}
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button>

													<Menu
														anchorEl={anchorEl}
														open={open && selectedUserId === u.id}
														onClose={handleClose}
														anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
														transformOrigin={{ vertical: "bottom", horizontal: "right" }}
													>
														{userSubscriptionPermissions.canManage && (
															<MenuItem
																onClick={() => {
																	/* TODO: implement change status action */ handleClose();
																}}
															>
																Change status
															</MenuItem>
														)}
														<MenuItem
															onClick={() => {
																/* TODO: implement preview action */ handleClose();
															}}
														>
															Preview
														</MenuItem>
													</Menu>
												</>
											)}
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</TableContainer>

				{/* Pagination controls */}
				{pagination.totalPages > 0 && (
					<div className="flex items-center justify-between gap-4 mt-4">
						<div className="text-sm text-gray-600 dark:text-gray-400">
							Page {pagination.page} of {pagination.totalPages} • {pagination.total} total
						</div>

						<div className="flex items-center gap-4">
							<Pagination
								count={pagination.totalPages}
								page={pagination.page}
								onChange={handlePageChange}
								shape="rounded"
								/* keep default styling */
							/>
						</div>
					</div>
				)}
			</div>
		</>
	);
};

export default AdminUserSubscriptionPage;
