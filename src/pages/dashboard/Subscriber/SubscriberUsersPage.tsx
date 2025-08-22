import { useState, type MouseEvent } from "react";
import {
    Box,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
    Typography,
    Chip,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    CircularProgress,
} from "@mui/material";
import { UserPlus } from "lucide-react";

import {
    useGetUsersQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
} from "@/store/api/userApi";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import CreateOrUpdateUserModal from "@/components/Admin/user/modals/CreateOrUpdateUserModal";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { PermissionGate } from "@/components/auth/PermissionGate";

const SubscriberUsersPage = () => {
    const { getResourcePermissions } = usePermissions();

    // Get permission set for subscriber-users resource
    const userPermissions = getResourcePermissions("subscriber-users");

    // Local UI states
    const [showModal, setShowModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [menuUser, setMenuUser] = useState<any | null>(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [confirmStatusChangeOpen, setConfirmStatusChangeOpen] = useState(false);

    // Data hooks – same APIs as Admin users page
    const { data: users = [], isLoading, refetch } = useGetUsersQuery();
    const { data: roles = [] } = useGetRolesQuery();
    const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
    const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
    const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

    // Guard: view permission required
    if (!userPermissions.canView) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UserPlus className="w-8 h-8 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        You don&apos;t have permission to view users.
                    </p>
                </div>
            </div>
        );
    }

    // Save handler used by CreateOrUpdateUserModal
    // NOTE: For creation role must be SLUG, for update role must be ROLE ID (same as Admin page)
    const handleSave = async (userData: {
        id?: string;
        fullName: string;
        email: string;
        phone?: string;
        password?: string;
        role: string;
        isActive: boolean;
    }) => {
        try {
            if (userData.id) {
                // Update flow
                const updatePayload = {
                    fullName: userData.fullName,
                    email: userData.email,
                    role: userData.role, // role ID on update
                    isActive: userData.isActive,
                };
                await updateUser({ id: userData.id, changes: updatePayload }).unwrap();
            } else {
                // Create flow
                const createPayload = {
                    email: userData.email,
                    fullName: userData.fullName,
                    password: userData.password!, // required on create
                    phone: userData.phone || "",
                    role: userData.role, // role SLUG on create
                    isActive: userData.isActive,
                };
                await createUser(createPayload).unwrap();
            }
            await refetch();
            setShowModal(false);
            setSelectedUser(null);
        } catch (err: any) {
            // Bubble up to modal for inline error display
            const errorMessage = err?.data?.message || err?.message || "An error occurred while saving user";
            throw new Error(errorMessage);
        }
    };

    // Context menu handlers
    const handleMenuOpen = (event: MouseEvent<HTMLButtonElement>, user: any) => {
        setAnchorEl(event.currentTarget);
        setMenuUser(user);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
        setMenuUser(null);
    };
    const handleEdit = () => {
        setSelectedUser(menuUser);
        setShowModal(true);
        handleMenuClose();
    };
    const handleChangeStatus = () => {
        setConfirmStatusChangeOpen(true);
    };
    const handleConfirmStatusChange = async () => {
        if (!menuUser?.id) return;
        try {
            const newStatus = menuUser.isActive !== false ? false : true;
            // Build update payload with role ID and existing fields (same pattern as admin page)
            const updateData = {
                fullName: menuUser?.user_metadata?.full_name || "",
                email: menuUser?.email || "",
                role: roles.find((r: any) => r.id === menuUser?.app_roles?.[0])?.id || "",
                isActive: newStatus,
            };
            await updateUser({ id: String(menuUser.id), changes: updateData }).unwrap();
            await refetch();
        } catch (err) {
            console.error("Error updating user status:", err);
        } finally {
            setConfirmStatusChangeOpen(false);
            setMenuUser(null);
            handleMenuClose();
        }
    };
    const handleDeleteClick = () => setConfirmDeleteOpen(true);
    const handleConfirmDelete = async () => {
        if (!menuUser?.id) return;
        try {
            await deleteUser(String(menuUser.id)).unwrap();
            await refetch();
        } catch (err) {
            console.error("Error deleting user:", err);
        } finally {
            setConfirmDeleteOpen(false);
            setMenuUser(null);
            handleMenuClose();
        }
    };

    return (
        <>
            {/* Page Header */}
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">
                    User Management
                </h2>
                <div className="ml-auto">
                    <PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE}>
                        <button
                            className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                            onClick={() => {
                                setSelectedUser(null);
                                setShowModal(true);
                            }}
                        >
                            <UserPlus size={16} /> Add New User
                        </button>
                    </PermissionGate>
                </div>
            </div>

            {/* Users Table */}
            <div className="wh-box overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-10">
                        <CircularProgress size={28} />
                        <span className="ml-3 text-sm text-muted-foreground">Loading users...</span>
                    </div>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Full Name</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Phone</TableCell>
                                    <TableCell>Role</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {users.map((u: any, index: number) => (
                                    <TableRow
                                        key={u.id}
                                        className={`border-b hover:bg-muted/50 transition-colors ${index % 2 === 0 ? "bg-background" : "bg-muted/20"
                                            }`}
                                    >
                                        <TableCell className="!align-middle">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <span className="text-sm font-medium text-primary">
                                                        {u?.user_metadata?.fullName?.charAt(0)?.toUpperCase() ||
                                                            u?.email?.charAt(0)?.toUpperCase()}
                                                    </span>
                                                </div>
                                                <span className="font-medium">{u?.user_metadata?.fullName || "N/A"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!align-middle">{u?.email}</TableCell>
                                        <TableCell className="!align-middle">
                                            {u?.user_metadata?.phone || u?.phone || "-"}
                                        </TableCell>
                                        <TableCell className="!align-middle">
                                            <span
                                                className={`inline-flex items-center font-semibold ${!roles.find((r: any) => r.id === u?.app_roles?.[0])?.name
                                                    ? "text-error-500"
                                                    : "text-brand-700"
                                                    }`}
                                            >
                                                {roles.find((r: any) => r.id === u?.app_roles?.[0])?.name || "No Role"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="!align-middle">
                                            <Chip
                                                label={u?.user_metadata?.isActive !== false ? "Active" : "Inactive"}
                                                color={u?.user_metadata?.isActive !== false ? "success" : "error"}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell className="!align-middle" align="right">
                                            <PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW}>
                                                <button
                                                    className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                                                    onClick={(e) => handleMenuOpen(e as any, u)}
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

            {/* Create/Update User Modal */}
            {showModal && (
                <CreateOrUpdateUserModal
                    onClose={() => {
                        setShowModal(false);
                        setSelectedUser(null);
                    }}
                    onSave={handleSave}
                    user={selectedUser}
                    roles={roles}
                    isLoading={isCreating || isUpdating}
                    viewOnly={!userPermissions.canManage}
                />
            )}

            {/* Busy/Progress Dialog */}
            <Dialog open={isCreating || isUpdating || isDeleting} maxWidth="xs">
                <DialogContent sx={{ textAlign: "center", py: 3 }}>
                    <CircularProgress size={40} sx={{ mb: 2 }} />
                    <Typography variant="body1">
                        {isCreating && "Creating user..."}
                        {isUpdating && "Updating user..."}
                        {isDeleting && "Deleting user..."}
                    </Typography>
                </DialogContent>
            </Dialog>

            {/* Context Menu */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <MenuItem onClick={handleEdit}>{userPermissions.canManage ? "Edit User" : "View User"}</MenuItem>
                {userPermissions.canManage && <MenuItem onClick={handleChangeStatus}>Change Status</MenuItem>}
                {userPermissions.canManage && (
                    <MenuItem onClick={handleDeleteClick} className="danger">
                        Delete User
                    </MenuItem>
                )}
            </Menu>

            {/* Status Change Confirmation */}
            <Dialog open={confirmStatusChangeOpen} onClose={() => setConfirmStatusChangeOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle className="text-foreground">Confirm Status Change</DialogTitle>
                <DialogContent>
                    <Typography className="text-muted-foreground">
                        Are you sure you want to {menuUser?.isActive !== false ? "deactivate" : "activate"} this user?
                    </Typography>
                    <Box mt={2} display="flex" justifyContent="flex-end" gap={1.5}>
                        <Button onClick={() => setConfirmStatusChangeOpen(false)} variant="outlined" size="small">
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmStatusChange} variant="contained" size="small">
                            Confirm
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle className="text-foreground">Delete User</DialogTitle>
                <DialogContent>
                    <Typography className="text-muted-foreground">This action cannot be undone.</Typography>
                    <Box mt={2} display="flex" justifyContent="flex-end" gap={1.5}>
                        <Button onClick={() => setConfirmDeleteOpen(false)} variant="outlined" size="small">
                            Cancel
                        </Button>
                        <Button color="error" onClick={handleConfirmDelete} variant="contained" size="small">
                            Delete
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default SubscriberUsersPage;
