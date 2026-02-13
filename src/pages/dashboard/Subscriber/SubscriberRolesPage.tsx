import React, { useState } from "react";
import {
	Typography,
	Menu,
	MenuItem,
	Dialog,
	DialogTitle,
	DialogContent,
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	CircularProgress,
	Tooltip,
} from "@mui/material";
import { Pagination, PaginationItem } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { X } from "lucide-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CreateOrUpdateRoleModal from "@/components/Admin/role/modals/CreateOrUpdateRoleModal";
import {
	useGetRolesQuery,
	useCreateRoleMutation,
	useUpdateRoleMutation,
	useDeleteRoleMutation,
	useGetPermissionsQuery,
} from "@/store/api/rolePermissionApi";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { PermissionGate } from "@/components/auth/PermissionGate";

// ✅ Use a wider param type matching the modal's onSave
type RoleSaveArg = {
	id?: number;
	name?: string; // optional (create/update)
	description?: string; // optional (immutable update)
	permission_ids: string[]; // required
};

const SubscriberRolesPage = () => {
	const { getResourcePermissions } = usePermissions();
	const [showModal, setShowModal] = useState(false);
	const [selectedRole, setSelectedRole] = useState<any | null>(null);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [menuRole, setMenuRole] = useState<any | null>(null);
	const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

	const { data: roles = [], isLoading, refetch } = useGetRolesQuery();
	const { data: permissions = [] } = useGetPermissionsQuery();
	const [createRole, { isLoading: isCreating }] = useCreateRoleMutation();
	const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();
	const [deleteRole, { isLoading: isDeleting }] = useDeleteRoleMutation();

	// Hide specific permissions from the Role Management UI (Subscriber side)
	const HIDDEN_PERMISSION_SLUGS = new Set<string>([
		"manage-subscription-plans",
		"view-subscription-plans",
		"view-credits",
		"manage-credits",
		"view-subscriber-settings",
		"manage-subscriber-settings",

		// ✅ Story requirement
		"view-agent-performance",
		"manage-agent-performance",
	]);
	const filteredPermissions = permissions.filter((p) => !HIDDEN_PERMISSION_SLUGS.has(p.slug));

	// subscriber-roles permissions (same shape as admin roles)
	const rolePermissions = getResourcePermissions("subscriber-roles");

	if (!rolePermissions.canView) {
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
								d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
					</div>
					<Typography className="text-muted-foreground">
						You do not have permission to view Subscriber Roles.
					</Typography>
				</div>
			</div>
		);
	}

	const handleNew = () => {
		setSelectedRole(null);
		setShowModal(true);
	};

	const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>, role: any) => {
		setAnchorEl(event.currentTarget);
		setMenuRole(role);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
	};

	const handleEdit = () => {
		setSelectedRole(menuRole);
		setShowModal(true);
		handleMenuClose();
	};

	const handleDeleteClick = () => {
		setConfirmDeleteOpen(true);
		handleMenuClose();
	};

	const handleConfirmDelete = async () => {
		if (!menuRole?.id) return;
		try {
			await deleteRole(String(menuRole.id)).unwrap();
			setConfirmDeleteOpen(false);
			setShowModal(false);
			setSelectedRole(null);
			await refetch();
		} catch (error) {
			console.error(error);
			// ❗ keep modal open;
		} finally {
			setMenuRole(null);
			handleMenuClose();
		}
	};

	const handleSave = async (roleData: RoleSaveArg) => {
		// Build payload dynamically to satisfy create/update/immutable cases
		const payload: any = { permission_ids: roleData.permission_ids };

		if (roleData.name !== undefined) payload.name = roleData.name;
		if (roleData.description !== undefined) payload.description = roleData.description;

		try {
			if (roleData.id) {
				// For update: never send slug (and for immutable roles you should already be
				// skipping name/description at the modal level)
				const { slug, ...updatePayload } = payload;
				console.log(slug);
				await updateRole({ id: String(roleData.id), changes: updatePayload }).unwrap();
			} else {
				await createRole(payload).unwrap();
			}
			await refetch();
		} catch (err) {
			console.error(err);
		} finally {
			setShowModal(false);
			setSelectedRole(null);
		}
	};

	// ============= TABLE CUSTOM PAGINATION START =============
	const [page, setPage] = React.useState(1);
	const rowsPerPage = 1; // Set how many rows you want per page

	// 1. Calculate the indices for the current slice
	const indexOfLastRow = page * rowsPerPage;
	const indexOfFirstRow = indexOfLastRow - rowsPerPage;

	// 2. Slice the data
	const currentRoles = roles.slice(indexOfFirstRow, indexOfLastRow);

	// 3. Handle page change
	const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
		setPage(value);
	};
	// ============= TABLE CUSTOM PAGINATION END =============

	return (
		<>
			<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
				<div className="flex flex-wrap gap-4 p-4 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
					<div className="flex flex-col">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Roles</h3>
						<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.75">
							Create and manage Bellagent studio roles &amp; permissions.
						</p>
					</div>
					{rolePermissions.canManage && (
						<div className="ml-auto inline-flex items-center gap-2">
							<button onClick={handleNew} className="site-btn">
								<img src="/images/icons/plus-icon.svg" alt="" className="filter brightness-0 invert" />{" "}
								New Role
							</button>
						</div>
					)}
				</div>

				{isLoading ? (
					<div className="py-8 flex gap-2 justify-center items-center text-brand-700 text-[18px] font-semibold">
						<CircularProgress size="24px" color="inherit" sx={{ color: "theme(colors.brand.700)" }} />{" "}
						Loading roles...
					</div>
				) : roles.length === 0 ? (
					<Typography className="text-gray-600 dark:text-gray-300">No roles found.</Typography>
				) : (
					<>
						<TableContainer>
							<Table className="default v3">
								<TableHead>
									<TableRow>
										<TableCell>Role Name</TableCell>
										<TableCell align="center" className="w-25">
											Actions
										</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{/* {roles.map((role) => ( */}
									{currentRoles.map((role) => (
										<TableRow key={role.id}>
											<TableCell className="!align-middle">{role.name}</TableCell>
											<TableCell className="!align-middle" align="center">
												<div className="flex items-center justify-center gap-1">
													<Tooltip placement="top" title="Edit">
														<button className="icon-btn">
															<img src="/images/icons/edit-icon-2.svg" alt="" />
														</button>
													</Tooltip>
													<Tooltip placement="top" title="Delete">
														<button className="icon-btn del">
															<img src="/images/icons/delete-icon-3.svg" alt="" />
														</button>
													</Tooltip>
												</div>
												<PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW}>
													<button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
														onClick={(e) => handleMenuClick(e, role)}
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button>
												</PermissionGate>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TableContainer>

						<Pagination
							count={Math.ceil(roles.length / rowsPerPage)}
							page={page}
							onChange={handlePageChange}
							variant="outlined"
							shape="rounded"
							className="pagination-v2"
							renderItem={(item) => (
								<PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
							)}
						/>
					</>
				)}
			</div>

			{/* Context Menu */}
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={handleMenuClose}
				anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
				transformOrigin={{ vertical: "bottom", horizontal: "right" }}
			>
				<MenuItem onClick={handleEdit}>{rolePermissions.canManage ? "Edit" : "View"}</MenuItem>
				{rolePermissions.canManage && (
					<MenuItem onClick={handleDeleteClick} className="danger">
						Delete
					</MenuItem>
				)}
			</Menu>

			{/* Delete Confirmation Dialog */}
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
					Confirm Delete
					<button
						onClick={() => setConfirmDeleteOpen(false)}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</DialogTitle>
				<DialogContent className="!pt-3">
					<span className="text-md text-gray-600 dark:text-gray-100">
						Are you sure you want to delete {menuRole?.name ? `the role "${menuRole.name}"` : "this role"}?
					</span>
					<div className="flex flex-wrap gap-4 justify-end items-center w-full mt-8">
						<span className="site-btn border-btn gray" onClick={() => setConfirmDeleteOpen(false)}>
							Cancel
						</span>
						<button
							type="submit"
							className="site-btn danger"
							onClick={handleConfirmDelete}
							disabled={isDeleting}
						>
							Delete
						</button>
					</div>
				</DialogContent>
			</Dialog>

			{/* Create/Update Modal */}
			{showModal && (
				<CreateOrUpdateRoleModal
					onClose={() => {
						setShowModal(false);
						setSelectedRole(null);
					}}
					onSave={handleSave}
					role={selectedRole}
					availablePermissions={filteredPermissions}
					viewOnly={!rolePermissions.canManage}
				/>
			)}

			{/* Loading Modal */}
			<Dialog open={isCreating || isUpdating || isDeleting} maxWidth="xs">
				<DialogContent sx={{ textAlign: "center", py: 3 }}>
					<CircularProgress size={40} sx={{ mb: 2 }} />
					<Typography variant="body1">
						{isCreating && "Creating role..."}
						{isUpdating && "Updating role..."}
						{isDeleting && "Deleting role..."}
					</Typography>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default SubscriberRolesPage;
