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

// ✅ union type: create case-এ name বাধ্যতামূলক, update case-এ ঐচ্ছিক
// ✅ Use a wider param type matching the modal's onSave
type RoleSaveArg = {
    id?: number;
    name?: string;          // optional (create/update উভয় কেসেই)
    slug?: string;          // optional; update হলে বাদ দেব
    description?: string;   // optional (immutable update এ বাদ দেব)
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

    // subscriber-roles permissions (same shape as admin roles)
    const rolePermissions = getResourcePermissions("subscriber-roles");

    if (!rolePermissions.canView) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <Typography className="text-muted-foreground">You do not have permission to view Subscriber Roles.</Typography>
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
        if (roleData.slug !== undefined) payload.slug = roleData.slug;

        try {
            if (roleData.id) {
                // For update: never send slug (and for immutable roles you should already be
                // skipping name/description at the modal level)
                const { slug, ...updatePayload } = payload;
                console.log(slug)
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
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">Subscriber Roles</h1>
                    <p className="text-sm text-muted-foreground">Create and manage workspace roles &amp; permissions.</p>
                </div>
                {rolePermissions.canManage && (
                    <Button onClick={handleNew} variant="default">New Role</Button>
                )}
            </div>

            {/* Role List */}
            <div className="wh-box mt-4">
                {isLoading ? (
                    <div className="py-8 flex gap-2 justify-center items-center text-brand-700 text-[18px] font-semibold">
                        <CircularProgress size="24px" color="inherit" sx={{ color: 'theme(colors.brand.700)' }} /> Loading roles...
                    </div>
                ) : roles.length === 0 ? (
                    <Typography color="text.secondary">No roles found.</Typography>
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
                                                    <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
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
                <MenuItem onClick={handleEdit}>
                    {rolePermissions.canManage ? 'Edit' : 'View'}
                </MenuItem>
                {rolePermissions.canManage && (
                    <MenuItem onClick={handleDeleteClick} className="danger">Delete</MenuItem>
                )}
            </Menu>

            {/* Delete Confirmation Dialog */}
            <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete {menuRole?.name ? `the role "${menuRole.name}"` : "this role"}?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmDeleteOpen(false)} variant="outline">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirmDelete}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700 text-white inline-flex items-center"
                    >
                        Delete
                    </Button>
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
                    availablePermissions={permissions}
                    viewOnly={!rolePermissions.canManage}
                />
            )}

            {/* Loading Modal */}
            <Dialog open={isCreating || isUpdating || isDeleting} maxWidth="xs">
                <DialogContent sx={{ textAlign: 'center', py: 3 }}>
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
