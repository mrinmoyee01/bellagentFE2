import React, { useState } from "react";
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

import { Button } from "@/components/ui/ButtonVariants";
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

	return (
		<>
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-semibold text-foreground tracking-tight">Roles</h1>
					<p className="text-sm text-muted-foreground">
						Create and manage workspace roles &amp; permissions.
					</p>
				</div>
				{rolePermissions.canManage && (
					<button
						onClick={handleNew}
						className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
					>
						New Role
					</button>
				)}
			</div>

			{/* Role List */}
			<div className="wh-box mt-4">
				{isLoading ? (
					<div className="py-8 flex gap-2 justify-center items-center text-brand-700 text-[18px] font-semibold">
						<CircularProgress size="24px" color="inherit" sx={{ color: "theme(colors.brand.700)" }} />{" "}
						Loading roles...
					</div>
				) : roles.length === 0 ? (
					<Typography className="text-gray-600 dark:text-gray-300">No roles found.</Typography>
				) : (
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell>Role Name</TableCell>
									<TableCell align="right">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{roles.map((role) => (
									<TableRow key={role.id}>
										<TableCell className="!align-middle">{role.name}</TableCell>
										<TableCell className="!align-middle" align="right">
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
				PaperProps={{ sx: { width: "100%", maxWidth: 328, borderRadius: 2 } }}
			>
				<DialogTitle>Confirm Delete</DialogTitle>
				<DialogContent className="!pb-10">
					<Typography>
						Are you sure you want to delete {menuRole?.name ? `the role "${menuRole.name}"` : "this role"}?
					</Typography>
				</DialogContent>
				<DialogActions className="!px-6 !py-4">
					<div className="flex flex-wrap gap-4 justify-center items-center w-full">
						<span
							className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
							onClick={() => setConfirmDeleteOpen(false)}
						>
							Cancel
						</span>
						<button
							type="submit"
							className="w-auto py-2 px-4 ml-auto min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition duration-300 cursor-pointer outline-none"
							onClick={handleConfirmDelete}
							disabled={isDeleting}
						>
							Delete
						</button>
					</div>
				</DialogActions>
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
