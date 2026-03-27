import React, { useMemo, useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	CircularProgress,
	Chip,
	Tooltip,
	Pagination,
	PaginationItem,
	TableSortLabel,
} from "@mui/material";
import { X } from "lucide-react";
// import { ArrowLeft, ArrowRight } from "lucide-react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";

import CreateOrUpdateSubUserModal from "@/components/Subscriber/user/modals/CreateOrUpdateSubUserModal";
import {
	useGetSubUsersQuery,
	useCreateSubUserMutation,
	useUpdateSubUserMutation,
	useDeleteSubUserMutation,
	useResendInviteMutation,
} from "@/store/api/userApi";
import type { SubUserRow, QuerySubUsers, CreateSubUserRequest, UpdateSubUserRequest } from "@/types/userDataTypes";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import SearchInput from "@/components/ui/SearchInput";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";

const SubscriberUsersPage: React.FC = () => {
	// query params (basic search/pagination – expand later if needed)
	const [page, setPage] = useState(1);
	const rowsPerPage = 10;
	const [search, setSearch] = useState<string>("");
	const query: QuerySubUsers = useMemo(() => ({ page, limit: rowsPerPage, search }), [page, rowsPerPage, search]);
	const { hasAnyPermission } = usePermissions();

	// data hooks
	const { data: list, isLoading, isFetching, refetch } = useGetSubUsersQuery(query);
	const rows = list?.data ?? []; // IMPORTANT: SubUsersList has `data`, not `items`
	const total = list?.meta?.total ?? 0;

	const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
		setPage(value);
	};

	// subscription data for seat limits
	const { data: subscriptionData } = useGetCurrentSubscriptionQuery();
	const seatLimit = subscriptionData?.subscription?.limits?.seatLimit ?? 0;

	// Sorting add

	const [orderBy, setOrderBy] = useState<string>("status");
	const [order, setOrder] = useState<"asc" | "desc">("desc");

	const handleRequestSort = (property: string) => {
		const isAsc = orderBy === property && order === "asc";
		setOrder(isAsc ? "desc" : "asc");
		setOrderBy(property);
	};

	const sortedRows = useMemo(() => {
		if (!orderBy) return rows;

		return [...rows].sort((a, b) => {
			let aValue: string | number = "";
			let bValue: string | number = "";

			switch (orderBy) {
				case "fullName":
					aValue = a.user?.fullName?.toLowerCase() ?? "";
					bValue = b.user?.fullName?.toLowerCase() ?? "";
					break;

				case "status":
					aValue = a.user?.isActive ? 1 : 0;
					bValue = b.user?.isActive ? 1 : 0;
					break;

				case "role":
					aValue = a.role?.name?.toLowerCase() ?? "";
					bValue = b.role?.name?.toLowerCase() ?? "";
					break;

				case "email":
					aValue = a.user?.email?.toLowerCase() ?? "";
					bValue = b.user?.email?.toLowerCase() ?? "";
					break;

				case "createdAt":
					aValue = a.createdAt ? new Date(a.createdAt).getTime() : 0;
					bValue = b.createdAt ? new Date(b.createdAt).getTime() : 0;
					break;

				default:
					return 0;
			}

			if (aValue < bValue) return order === "asc" ? -1 : 1;
			if (aValue > bValue) return order === "asc" ? 1 : -1;
			return 0;
		});
	}, [rows, orderBy, order]);

	// roles (optional role assignment in modal)
	// const { data: roles = [] } = useGetRolesQuery();
	const { data: rolesData } = useGetRolesQuery();
	const roles = rolesData?.roles ?? [];

	// CRUD mutations
	const [createSubUser, { isLoading: isCreating }] = useCreateSubUserMutation();
	const [updateSubUser, { isLoading: isUpdating }] = useUpdateSubUserMutation();
	const [deleteSubUser, { isLoading: isDeleting }] = useDeleteSubUserMutation();
	const [resendInvite, { isLoading: isResendingInvite }] = useResendInviteMutation();

	// modal/menu state
	const [showModal, setShowModal] = useState(false);
	const [selected, setSelected] = useState<SubUserRow | null>(null);

	const [menuUser, setMenuUser] = useState<SubUserRow | null>(null);

	const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

	const canManageUsers = hasAnyPermission([PERMISSION_SLUGS.USERS.MANAGE, PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE]);

	// Handlers
	const handleNew = () => {
		setSelected(null);
		setShowModal(true);
	};

	/* const handleView = () => {
		setSelected(menuUser);
		setShowModal(true);
		handleMenuClose();
	}; */

	const handleEdit = (member: SubUserRow) => {
		setMenuUser(member);
		setSelected(member);
		setShowModal(true);
	};

	// resend invite handler
	const handleResendInvite = async (member: SubUserRow): Promise<void> => {
		const email = member.user?.email;
		if (!email) return;

		try {
			await resendInvite({ email }).unwrap();
			await refetch();
		} catch (error) {
			console.error("Failed to resend invite", error);
		}
	};
	// end resend invite handler

	const handleDeleteClick = (member: SubUserRow) => {
		setConfirmDeleteOpen(true);
		setMenuUser(member);
	};

	const handleConfirmDelete = async () => {
		if (!menuUser?.profileId) return;
		try {
			await deleteSubUser(menuUser.profileId).unwrap();
			setConfirmDeleteOpen(false);
			await refetch();
		} catch (err) {
			console.error(err);
		}
	};

	// Save (create/update)
	const handleSave = async (
		payload: (CreateSubUserRequest & { id?: string }) | (UpdateSubUserRequest & { id?: string })
	) => {
		try {
			if (payload.id) {
				const { id, ...changes } = payload as UpdateSubUserRequest & { id: string };
				await updateSubUser({ id, changes }).unwrap();
			} else {
				await createSubUser(payload as CreateSubUserRequest).unwrap();
			}
			setShowModal(false);
			setSelected(null);
			await refetch();
		} catch (err: any) {
			console.error("Failed to save sub-user", err);
			throw new Error(err?.data?.message || err?.message || "Save failed");
		}
	};

	return (
		<>
			<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
				<div className="flex flex-wrap gap-4 p-4 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
					<div className="flex flex-col">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Members</h3>
						<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.75">
							{/* Manage your team members. Total Team Member Seats Consumed: {total}/{seatLimit} */}
							Manage your team members. Total Seats: {total}/{seatLimit}
						</p>
					</div>
					<div className="inline-flex flex-col sm:flex-row items-end w-full sm:w-auto gap-2 ml-auto self-end">
						{/* Debounced search input (calls onChange after debounceMs) */}
						<SearchInput
							placeholder="Search"
							value={search}
							onChange={setSearch}
							debounceMs={500}
							className="w-full sm:w-64 flex-1 sm:flex-initial min-h-10"
						/>
						{canManageUsers && (
							<button className="site-btn text-nowrap" onClick={handleNew}>
								Invite Team Member
							</button>
						)}
					</div>
				</div>

				<TableContainer>
					<Table className="default v3">
						<TableHead>
							<TableRow>
								{/* <TableCell sortDirection={orderBy === "fullName" ? order : false}>
									<TableSortLabel
										active={orderBy === "fullName"}
										direction={orderBy === "fullName" ? order : "asc"}
										onClick={() => handleRequestSort("fullName")}
									>
										Name
									</TableSortLabel>
								</TableCell> */}
								<TableCell sortDirection={orderBy === "fullName" ? order : false}>
									<TableSortLabel
										active={orderBy === "fullName"}
										direction={orderBy === "fullName" ? order : "asc"}
										onClick={() => handleRequestSort("fullName")}
										IconComponent={UnfoldMoreIcon}
										sx={{
											"& .MuiTableSortLabel-icon": {
												opacity: 1, // always visible
											},
											"&.Mui-active .MuiTableSortLabel-icon": {
												color: "#111827", // darker when active
											},
										}}
									>
										Name
									</TableSortLabel>
								</TableCell>

								<TableCell sortDirection={orderBy === "status" ? order : false}>
									<TableSortLabel
										active={orderBy === "status"}
										direction={orderBy === "status" ? order : "desc"}
										onClick={() => handleRequestSort("status")}
										sx={{
											"& .MuiTableSortLabel-icon": {
												opacity: 1,
											},
										}}
									>
										Status
									</TableSortLabel>
								</TableCell>

								<TableCell sortDirection={orderBy === "role" ? order : false}>
									<TableSortLabel
										active={orderBy === "role"}
										direction={orderBy === "role" ? order : "asc"}
										onClick={() => handleRequestSort("role")}
										IconComponent={UnfoldMoreIcon}
										sx={{
											"& .MuiTableSortLabel-icon": {
												opacity: 1,
											},
											"&.Mui-active .MuiTableSortLabel-icon": {
												color: "#111827",
											},
										}}
									>
										Role
									</TableSortLabel>
								</TableCell>

								<TableCell sortDirection={orderBy === "email" ? order : false}>
									<TableSortLabel
										active={orderBy === "email"}
										direction={orderBy === "email" ? order : "asc"}
										onClick={() => handleRequestSort("email")}
										IconComponent={UnfoldMoreIcon}
										sx={{
											"& .MuiTableSortLabel-icon": {
												opacity: 1,
											},
											"&.Mui-active .MuiTableSortLabel-icon": {
												color: "#111827",
											},
										}}
									>
										Email
									</TableSortLabel>
								</TableCell>

								{/* <TableCell>Active</TableCell> */}
								<TableCell sortDirection={orderBy === "createdAt" ? order : false}>
									<TableSortLabel
										active={orderBy === "createdAt"}
										direction={orderBy === "createdAt" ? order : "asc"}
										onClick={() => handleRequestSort("createdAt")}
										IconComponent={UnfoldMoreIcon}
										sx={{
											"& .MuiTableSortLabel-icon": {
												opacity: 1,
											},
											"&.Mui-active .MuiTableSortLabel-icon": {
												color: "#111827",
											},
										}}
									>
										Created
									</TableSortLabel>
								</TableCell>

								{canManageUsers && (
									<TableCell align="center" className="w-25">
										Actions
									</TableCell>
								)}
							</TableRow>
						</TableHead>
						<TableBody>
							{isLoading || isFetching ? (
								<TableRow>
									<TableCell colSpan={6} className="!align-middle">
										<div className="flex items-center justify-center py-8">
											<CircularProgress size={24} />
										</div>
									</TableCell>
								</TableRow>
							) : rows.length === 0 ? (
								<TableRow>
									<TableCell colSpan={6} className="!align-middle">
										<div className="flex items-center justify-center py-10 text-muted-foreground">
											No member accounts are live.
										</div>
									</TableCell>
								</TableRow>
							) : (
								sortedRows.map((u) => {
									const name = u.user?.fullName ?? "—";
									const email = u.user?.email ?? "—";
									// More robust status logic:
									// 1. If user object exists and is active -> Active
									// 2. If user exists but NOT active -> Inactive
									// 3. Fallback: If inviteStatus exists -> Pending / Invite Sent
									const statusLabel = u.user
										? u.user.isActive
											? "Active"
											: "Inactive"
										: u.inviteStatus
											? "Pending"
											: "—";

									const created = u.createdAt ? new Date(u.createdAt).toLocaleString() : "—";
									return (
										<TableRow key={u.profileId}>
											<TableCell className="!align-middle">{name}</TableCell>
											<TableCell>
												<Chip
													label={statusLabel}
													size="small"
													className="status-chip"
													icon={
														<span
															className={`${
																statusLabel === "Active"
																	? "bg-[var(--success-500)]"
																	: statusLabel === "Pending"
																		? "bg-yellow-500"
																		: "bg-gray-400"
															} w-1.5 h-1.5 rounded-full`}
														></span>
													}
												/>
											</TableCell>
											<TableCell className="!align-middle">{u.role?.name ?? "—"}</TableCell>
											<TableCell className="!align-middle">{email}</TableCell>
											<TableCell className="!align-middle">{created}</TableCell>
											{canManageUsers && (
												<TableCell className="!align-middle" align="center">
													<div className="flex items-center justify-center gap-1">
														<Tooltip placement="top" title="Edit">
															<button className="icon-btn" onClick={() => handleEdit(u)}>
																<img src="/images/icons/edit-icon-2.svg" alt="" />
															</button>
														</Tooltip>

														{/* resend invite, visible only if the invite link is expired or accepted but not completed setup */}
														{u.inviteStatus &&
															(u.inviteStatus.isExpired ||
																(u.inviteStatus.state === "accepted" &&
																	u.inviteStatus.hasCompletedSetup === false)) && (
																<Tooltip placement="top" title="Resend invite">
																	<button
																		className="icon-btn"
																		onClick={() => handleResendInvite(u)}
																		disabled={isResendingInvite}
																	>
																		<img
																			src="/images/icons/email-icon.svg"
																			alt=""
																		/>
																	</button>
																</Tooltip>
															)}
														{/* end resend invite */}

														<Tooltip placement="top" title="Delete">
															<button
																className="icon-btn del"
																onClick={() => handleDeleteClick(u)}
															>
																<img src="/images/icons/delete-icon-3.svg" alt="" />
															</button>
														</Tooltip>
													</div>
													{/* <button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
														onClick={(e) => handleMenuOpen(e, u)}
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button> */}
												</TableCell>
											)}
										</TableRow>
									);
								})
							)}
						</TableBody>
					</Table>
				</TableContainer>
				{/* <div className="c-pagination-container px-4 py-3.5">
					<button className="site-btn border-btn gray">
						<ArrowLeft size={20} />
						Previous
					</button>
					
					<ul className="c-pagination">
						<li>
							<button className={`number active`}>1</button>
						</li>
						<li>
							<button className={`number`}>2</button>
						</li>
						<li>
							<button className={`number`}>3</button>
						</li>
						<li>
							<button className={`number disabled`}>...</button>
						</li>
						<li>
							<button className={`number`}>8</button>
						</li>
						<li>
							<button className={`number`}>9</button>
						</li>
						<li>
							<button className={`number`}>10</button>
						</li>
					</ul>
					<button className="site-btn border-btn gray">
						Next
						<ArrowRight size={20} />
					</button>
				</div> */}

				<Pagination
					count={Math.ceil(total / rowsPerPage)}
					page={page}
					onChange={handlePageChange}
					variant="outlined"
					shape="rounded"
					className="pagination-v2"
					renderItem={(item) => (
						<PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
					)}
				/>
			</div>

			{/* Delete confirm */}
			<Dialog
				open={confirmDeleteOpen}
				onClose={() => setConfirmDeleteOpen(false)}
				PaperProps={{
					sx: {
						width: "100%",
						maxWidth: "560px",
						borderRadius: "10px",
					},
				}}
			>
				<DialogTitle className="flex items-center justify-between">
					Delete team member?
					<button
						onClick={() => setConfirmDeleteOpen(false)}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</DialogTitle>
				<DialogContent dividers>
					<span className="text-gray-600 dark:text-gray-200 text-md">
						Are you sure you want to remove{" "}
						<strong>{menuUser?.user?.fullName || "this team member"}</strong> from your team?
					</span>
				</DialogContent>
				<DialogActions className="!px-6 !py-3">
					<div className="flex flex-wrap gap-3 justify-end items-center w-full">
						<button className="site-btn border-btn gray v2" onClick={() => setConfirmDeleteOpen(false)}>
							Cancel
						</button>
						<button className="site-btn danger" onClick={handleConfirmDelete} disabled={isDeleting}>
							{isDeleting ? "Deleting…" : "Delete"}
						</button>
					</div>
				</DialogActions>
			</Dialog>

			{/* Create/Update modal */}
			<CreateOrUpdateSubUserModal
				open={showModal}
				onClose={() => {
					setShowModal(false);
					setSelected(null);
				}}
				initial={selected}
				roles={roles}
				loading={isCreating || isUpdating}
				onSave={handleSave}
			/>
		</>
	);
};

export default SubscriberUsersPage;
