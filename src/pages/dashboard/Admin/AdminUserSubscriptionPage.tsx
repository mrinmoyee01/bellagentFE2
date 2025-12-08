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
	Pagination as MuiPagination,
	Box,
	CircularProgress,
} from "@mui/material";

import { usePermissions } from "@/hooks/usePermissions";
import { useGetUsersWithSubscriptionsQuery } from "@/store/api/userApi";

const limit = 10;

const AdminUserSubscriptionPage: React.FC = () => {
	// Permissions
	const { getResourcePermissions } = usePermissions();
	const userSubscriptionPermissions = getResourcePermissions("user-subscriptions");

	// Pagination state
	const [page, setPage] = React.useState<number>(1);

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

	// Derived data
	const users: any[] = data?.data ?? []; // data shape: { data: [...], pagination: {...} }
	const pagination = data?.pagination ?? { total: 0, page: page, limit: limit, totalPages: 0 };

	return (
		<>
			<div className="flex flex-wrap gap-3 items-center pb-4">
				<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">
					{`Subscription & Billing`}
				</h2>
			</div>

			<div className="wh-box mt-4">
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
							{/* Loading state: show circular loader similar UX across app */}
							{isLoading || isFetching ? (
								<TableRow>
									<TableCell colSpan={8} className="!align-middle !text-center py-8">
										<CircularProgress size={24} />
									</TableCell>
								</TableRow>
							) : (
								<>
									{/* Empty state */}
									{!isLoading && !isFetching && users.length === 0 && (
										<TableRow>
											<TableCell
												colSpan={8}
												className="!align-middle text-center py-10 text-gray-500 dark:text-gray-400"
											>
												No data found
											</TableCell>
										</TableRow>
									)}

									{/* Rows */}
									{users.map((u: any, index: number) => {
										const srNo = (pagination.page - 1) * pagination.limit + index + 1;
										const fullName = u?.user_metadata?.full_name ?? "-";
										const email = u?.email ?? u?.user_metadata?.email ?? "-";
										const subscription = u?.subscription;
										const planName = subscription?.planName ?? subscription?.plan_key ?? "-";
										const startDate =
											subscription?.periodStart ?? subscription?.billingCycleStart ?? null;
										const endDate =
											subscription?.periodEnd ?? subscription?.billingCycleEnd ?? null;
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
																anchorOrigin={{
																	vertical: "bottom",
																	horizontal: "right",
																}}
																transformOrigin={{
																	vertical: "bottom",
																	horizontal: "right",
																}}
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
								</>
							)}
						</TableBody>
					</Table>
				</TableContainer>

				{/* Pagination — match AiAgentListPage: centered, rounded */}
				{users.length > 0 && !isLoading && !isFetching && (
					<Box display="flex" justifyContent="center" mt={4}>
						<MuiPagination
							count={pagination.totalPages}
							page={page}
							onChange={handlePageChange}
							color="primary"
							shape="rounded"
						/>
					</Box>
				)}
			</div>
		</>
	);
};

export default AdminUserSubscriptionPage;
