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
    IconButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import { Button } from "@/components/ui/ButtonVariants";
import CreateOrUpdateSubUserModal from "@/components/Subscriber/user/modals/CreateOrUpdateSubUserModal";
import {
    useGetSubUsersQuery,
    useCreateSubUserMutation,
    useUpdateSubUserMutation,
    useDeleteSubUserMutation,
} from "@/store/api/userApi";
import type {
    SubUserRow,
    QuerySubUsers,
    CreateSubUserRequest,
    UpdateSubUserRequest,
} from "@/types/userDataTypes";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import SearchInput from "@/components/ui/SearchInput";

const SubscriberUsersPage: React.FC = () => {
    // query params (basic search/pagination – expand later if needed)
    const [search, setSearch] = useState<string>("");
    const query: QuerySubUsers = useMemo(
        () => ({ page: 1, limit: 25, search }),
        [search],
    );

    // data hooks
    const { data: list, isLoading, isFetching, refetch } = useGetSubUsersQuery(query);
    const rows = list?.data ?? []; // IMPORTANT: SubUsersList has `data`, not `items`
    const total = list?.meta?.total ?? 0;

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

    const handleView = () => {
        setSelected(menuUser);
        setShowModal(true);
        handleMenuClose();
    };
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
        payload:
            | (CreateSubUserRequest & { id?: string })
            | (UpdateSubUserRequest & { id?: string }),
    ) => {
        try {
            if (payload.id) {
                const { id, ...changes } = payload as UpdateSubUserRequest & { id: string };
                await updateSubUser({ id, changes }).unwrap();
            } else {
                await createSubUser(payload as CreateSubUserRequest).unwrap();
            }
            await refetch();
            setShowModal(false);
            setSelected(null);
        } catch (err: any) {
            console.error("Failed to save sub-user", err);
            throw new Error(err?.data?.message || err?.message || "Save failed");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <Typography variant="h5" className="font-semibold">
                        Subscriber — Sub Users
                    </Typography>
                    <Typography className="text-muted-foreground">
                        Manage your sub-users. Total: {total}
                    </Typography>
                </div>
                <div className="flex gap-2">
                    {/* Debounced search input (calls onChange after debounceMs) */}
                    <SearchInput
                        placeholder="Search by name or email"
                        value={search}
                        onChange={setSearch}
                        debounceMs={500}
                        className="w-64"
                    />
                    <Button onClick={handleNew}>Add Sub User</Button>
                </div>
            </div>

            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-0 bg-white dark:bg-[var(--gray-800)] shadow-sm overflow-hidden">
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>Role</TableCell>
                                <TableCell>Active</TableCell>
                                <TableCell>Created</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(isLoading || isFetching) ? (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <div className="flex items-center justify-center py-8">
                                            <CircularProgress size={24} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : rows.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <div className="flex items-center justify-center py-10 text-muted-foreground">
                                            No sub-users found.
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rows.map((u) => {
                                    const name = u.user?.fullName ?? "—";
                                    const email = u.user?.email ?? "—";
                                    const isActive = (u.user?.isActive ?? true) ? "Yes" : "No";
                                    const created = u.createdAt
                                        ? new Date(u.createdAt).toLocaleString()
                                        : "—";
                                    return (
                                        <TableRow key={u.profileId}>
                                            <TableCell>{name}</TableCell>
                                            <TableCell>{email}</TableCell>
                                            <TableCell>{u.role?.name ?? '—'}</TableCell>
                                            <TableCell>{isActive}</TableCell>
                                            <TableCell>{created}</TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    aria-label="more"
                                                    onClick={(e) => handleMenuOpen(e, u)}
                                                    size="small"
                                                >
                                                    <MoreVertIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>

            <Menu anchorEl={anchorEl} open={menuOpen} onClose={handleMenuClose}>
                <MenuItem onClick={handleView}>View</MenuItem>
                <MenuItem onClick={handleEdit}>Edit</MenuItem>
                <MenuItem onClick={handleDeleteClick} className="text-red-600">
                    Delete
                </MenuItem>
            </Menu>

            {/* Delete confirm */}
            <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
                <DialogTitle>Delete this sub-user?</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="default"
                        className="!bg-red-600 !text-white hover:!bg-red-700"
                        onClick={handleConfirmDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting…" : "Delete"}
                    </Button>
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
        </div>
    );
};

export default SubscriberUsersPage;
