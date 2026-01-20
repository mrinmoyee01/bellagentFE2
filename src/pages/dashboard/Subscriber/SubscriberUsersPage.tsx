import React, { useMemo, useState, type MouseEvent } from "react";
import {
	Typography,
	Menu,
	MenuItem,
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
} from "@mui/material";

import CreateOrUpdateSubUserModal from "@/components/Subscriber/user/modals/CreateOrUpdateSubUserModal";
import {
	useGetSubUsersQuery,
	useCreateSubUserMutation,
	useUpdateSubUserMutation,
	useDeleteSubUserMutation,
} from "@/store/api/userApi";
import type { SubUserRow, QuerySubUsers, CreateSubUserRequest, UpdateSubUserRequest } from "@/types/userDataTypes";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import SearchInput from "@/components/ui/SearchInput";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";

const SubscriberUsersPage: React.FC = () => {
	// query params (basic search/pagination – expand later if needed)
	const [search, setSearch] = useState<string>("");
	const query: QuerySubUsers = useMemo(() => ({ page: 1, limit: 25, search }), [search]);
	const { hasAnyPermission } = usePermissions();

	// data hooks
	const { data: list, isLoading, isFetching, refetch } = useGetSubUsersQuery(query);
	const rows = list?.data ?? []; // IMPORTANT: SubUsersList has `data`, not `items`
	const total = list?.meta?.total ?? 0;

	// subscription data for seat limits
	const { data: subscriptionData } = useGetCurrentSubscriptionQuery();
	const seatLimit = subscriptionData?.subscription?.limits?.seatLimit ?? 0;

	// roles (optional role assignment in modal)
	const { data: roles = [] } = useGetRolesQuery();

	// CRUD mutations
	const [createSubUser, { isLoading: isCreating }] = useCreateSubUserMutation();
	const [updateSubUser, { isLoading: isUpdating }] = useUpdateSubUserMutation();
	const [deleteSubUser, { isLoading: isDeleting }] = useDeleteSubUserMutation();

	// modal/menu state
	const [showModal, setShowModal] = useState(false);
	const [selected, setSelected] = useState<SubUserRow | null>(null);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [menuUser, setMenuUser] = useState<SubUserRow | null>(null);
	const menuOpen = Boolean(anchorEl);
	const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

	const canManageUsers = hasAnyPermission([PERMISSION_SLUGS.USERS.MANAGE, PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE]);

	// Handlers
	const handleNew = () => {
		setSelected(null);
		setShowModal(true);
	};

	const handleMenuOpen = (e: MouseEvent<HTMLButtonElement>, user: SubUserRow) => {
		setAnchorEl(e.currentTarget);
		setMenuUser(user);
	};
	const handleMenuClose = () => {
		setAnchorEl(null);
	};

	/* const handleView = () => {
		setSelected(menuUser);
		setShowModal(true);
		handleMenuClose();
	}; */

	const handleEdit = () => {
		setSelected(menuUser);
		setShowModal(true);
		handleMenuClose();
	};

	const handleDeleteClick = () => {
		setConfirmDeleteOpen(true);
		handleMenuClose();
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
			<div className="flex flex-col sm:flex-row flex-wrap sm:items-center justify-between gap-x-3 gap-y-3">
				<div>
					<h2 className="text-2xl font-semibold text-foreground tracking-tight">Team Members</h2>
					<p className="text-sm text-muted-foreground">
						Manage your team members. Total Team Member Seats Consumed: {total}/{seatLimit}
					</p>
				</div>
				<div className="flex w-full sm:w-auto gap-2">
					{/* Debounced search input (calls onChange after debounceMs) */}
					<SearchInput
						placeholder="Search by name or email"
						value={search}
						onChange={setSearch}
						debounceMs={500}
						className="w-64 flex-1 sm:flex-initial"
					/>
					{canManageUsers && (
						<button className="site-btn sm text-nowrap" onClick={handleNew}>
							Invite Team Member
						</button>
					)}
				</div>
			</div>

			<div className="wh-box mt-4">
				<TableContainer>
					<Table>
						<TableHead>
							<TableRow>
								<TableCell>Name</TableCell>
								<TableCell>Role</TableCell>
								<TableCell>Email</TableCell>
								<TableCell>Active</TableCell>
								<TableCell>Created</TableCell>
								{canManageUsers && <TableCell align="right">Actions</TableCell>}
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
								rows.map((u) => {
									const name = u.user?.fullName ?? "—";
									const email = u.user?.email ?? "—";
									const isActive = (u.user?.isActive ?? true) ? "Yes" : "No";
									const created = u.createdAt ? new Date(u.createdAt).toLocaleString() : "—";
									return (
										<TableRow key={u.profileId}>
											<TableCell className="!align-middle">{name}</TableCell>
											<TableCell className="!align-middle">{u.role?.name ?? "—"}</TableCell>
											<TableCell className="!align-middle">{email}</TableCell>
											<TableCell className="!align-middle">{isActive}</TableCell>
											<TableCell className="!align-middle">{created}</TableCell>
											{canManageUsers && (
												<TableCell align="right" className="!align-middle">
													<button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
														onClick={(e) => handleMenuOpen(e, u)}
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button>
												</TableCell>
											)}
										</TableRow>
									);
								})
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</div>

			<Menu anchorEl={anchorEl} open={menuOpen} onClose={handleMenuClose}>
				{/* <MenuItem onClick={handleView}>View</MenuItem> */}
				<MenuItem onClick={handleEdit}>Edit</MenuItem>
				<MenuItem onClick={handleDeleteClick} className="danger">
					Delete
				</MenuItem>
			</Menu>

			{/* Delete confirm */}
			<Dialog
				open={confirmDeleteOpen}
				onClose={() => setConfirmDeleteOpen(false)}
				PaperProps={{ sx: { width: "100%", maxWidth: 328, borderRadius: 2 } }}
			>
				<DialogTitle>Delete this Team Member?</DialogTitle>
				<DialogContent className="!pb-10">
					<Typography>This action cannot be undone.</Typography>
				</DialogContent>
				<DialogActions className="!px-6 !py-4">
					<div className="flex flex-wrap gap-4 justify-center items-center w-full">
						<button
							className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
							onClick={() => setConfirmDeleteOpen(false)}
						>
							Cancel
						</button>
						<button
							className="w-auto py-2 px-4 ml-auto min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition duration-300 cursor-pointer outline-none"
							onClick={handleConfirmDelete}
							disabled={isDeleting}
						>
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
