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
  DialogActions,
  CircularProgress,
  useTheme,
} from "@mui/material";
import { UserPlus, Users, UserCheck, ListTodo } from "lucide-react";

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

const AdminUserPage = () => {
  const theme = useTheme();
  const { getResourcePermissions } = usePermissions();

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmStatusChangeOpen, setConfirmStatusChangeOpen] = useState(false);

  const { data: users = [], isLoading, refetch } = useGetUsersQuery();
  const { data: roles = [] } = useGetRolesQuery();

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  // Get user permissions
  const userPermissions = getResourcePermissions('users');

  // Check if user has view permissions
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
        // For updates, use role id (userData.role already contains id)
        const updatePayload = {
          fullName: userData.fullName,
          email: userData.email,
          role: userData.role,
          isActive: userData.isActive,
        };
        await updateUser({ id: userData.id, changes: updatePayload }).unwrap();
      } else {
        // For creation, use role slug (userData.role already contains slug)
        const createPayload = {
          email: userData.email,
          fullName: userData.fullName,
          password: userData.password!,
          phone: userData.phone || "",
          role: userData.role,
          isActive: userData.isActive,
        };
        await createUser(createPayload).unwrap();
      }
      await refetch();
      // Only close modal on success
      setShowModal(false);
      setSelectedUser(null);
    } catch (err: any) {
      console.error("Error saving user:", err);
      // Extract error message from the API response
      const errorMessage = err?.data?.message || err?.message || "An error occurred while saving user";
      throw new Error(errorMessage);
    }
  };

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

      // For status change, send only what's needed  
      const updateData = {
        fullName: menuUser?.user_metadata?.full_name || '',
        email: menuUser?.email || '',
        role: roles.find(role => role.id === menuUser?.app_roles?.[0])?.id || '',
        isActive: newStatus
      };

      await updateUser({
        id: String(menuUser.id),
        changes: updateData
      }).unwrap();
      await refetch();
    } catch (err) {
      console.error("Error updating user status:", err);
    } finally {
      setConfirmStatusChangeOpen(false);
      setMenuUser(null);
      handleMenuClose();
    }
  };

  const handleDeleteClick = () => {
    setConfirmDeleteOpen(true);
  };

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
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">User Management
          {/* <small className="block w-full font-normal text-[13px] leading-[17px] mt-1">Manage system users and their permissions</small> */}
        </h2>
        <div className="ml-auto">
          <PermissionGate permission={PERMISSION_SLUGS.USERS.MANAGE}>
            <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
              onClick={() => {
                setSelectedUser(null);
                setShowModal(true);
              }}
            >
              <UserPlus size={18} />
              Add New User
            </button>
          </PermissionGate>
        </div>
      </div>

      <div className="py-4 hidden sm:block">
        <div className="flex flex-wrap -m-2">
          <div className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
            <div className="card-box">
              <span className="icon">
                <Users size={28} color={theme.palette.primary.main} />
              </span>
              <Box>
                <Typography variant="h6">{users.length}</Typography>
                <Typography variant="body2" className="sub-nm">
                  Total Users
                </Typography>
              </Box>
            </div>
          </div>

          <div className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
            <div className="card-box">
              <span className="icon">
                <UserCheck size={28} color={theme.palette.primary.main} />
              </span>
              <Box>
                <Typography variant="h6">{users.filter((u: any) => u.isActive !== false).length}</Typography>
                <Typography variant="body2" className="sub-nm">
                  Active Users
                </Typography>
              </Box>
            </div>
          </div>

          <div className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
            <div className="card-box">
              <span className="icon">
                <ListTodo size={28} color={theme.palette.primary.main} />
              </span>
              <Box>
                <Typography variant="h6">{roles.length}</Typography>
                <Typography variant="body2" className="sub-nm">
                  Available Roles
                </Typography>
              </Box>
            </div>
          </div>
        </div>
      </div>

      <div className="wh-box mt-4">
        {/* <h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-3">Admin Users List</h3> */}

        {/* User table */}
        {isLoading ? (
          <div className="py-8 flex gap-2 justify-center items-center text-brand-700 text-[18px] font-semibold">
            <CircularProgress size="24px" color="inherit" sx={{ color: 'theme(colors.brand.700)' }} /> Loading users...
          </div>
        ) : users.length === 0 ? (
          <Box className="p-8 text-center">
            <UserPlus size={48} className="mx-auto text-muted-foreground mb-4" />
            <Typography variant="h6" className="text-muted-foreground mb-2">
              No users found
            </Typography>
            <Typography variant="body2" className="text-muted-foreground mb-4">
              Get started by adding your first user
            </Typography>
            <PermissionGate permission={PERMISSION_SLUGS.USERS.MANAGE}>
              <button onClick={() => { setSelectedUser(null); setShowModal(true); }} className="text-brand-700 text-[14px] font-semibold mt-3 py-1.5 px-3 rounded-md cursor-pointer outline-none bg-[var(--brand-700)]/5 hover:bg-[var(--brand-700)]/10">
                Add First User
              </button>
            </PermissionGate>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    Full Name
                  </TableCell>
                  <TableCell>
                    Email
                  </TableCell>
                  <TableCell>
                    Phone
                  </TableCell>
                  <TableCell>
                    Role
                  </TableCell>
                  <TableCell>
                    Status
                  </TableCell>
                  <TableCell align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u: any, index: number) => (
                  <TableRow
                    key={u.id}
                    className={`border-b hover:bg-muted/50 transition-colors ${index % 2 === 0 ? 'bg-background' : 'bg-muted/20'
                      }`}
                  >
                    <TableCell className="!align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {u?.user_metadata?.fullName?.charAt(0)?.toUpperCase() || u?.email?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium">
                          {u?.user_metadata?.fullName || 'N/A'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="!align-middle">
                      {u?.email}
                    </TableCell>
                    <TableCell className="!align-middle">
                      {u?.user_metadata?.phone || u?.phone || '-'}
                    </TableCell>
                    <TableCell className="!align-middle">
                      <span className={`inline-flex items-center font-semibold ${!roles.find(role => role.id === u?.app_roles?.[0])?.name ? 'text-error-500' : 'text-brand-700'}
  `}>
                        {roles.find(role => role.id === u?.app_roles?.[0])?.name || 'No Role'}
                      </span>
                    </TableCell>
                    <TableCell className="!align-middle">
                      <Chip
                        label={u?.user_metadata?.isActive !== false ? 'Active' : 'Inactive'}
                        color={u?.user_metadata?.isActive !== false ? 'success' : 'error'}
                        size="small"
                      />
                      {/* <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        u.isActive !== false 
                          ? 'bg-success/10 text-success' 
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </span> */}
                    </TableCell>
                    <TableCell className="!align-middle" align="right">
                      <PermissionGate permission={PERMISSION_SLUGS.USERS.VIEW}>
                        <button
                          className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                          onClick={(e) => handleMenuOpen(e, u)}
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

      {/* Loading Modal */}
      <Dialog open={isCreating || isUpdating || isDeleting} maxWidth="xs">
        <DialogContent sx={{ textAlign: 'center', py: 3 }}>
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
        <MenuItem onClick={handleEdit}>
          {userPermissions.canManage ? 'Edit User' : 'View User'}
        </MenuItem>
        {userPermissions.canManage && (
          <MenuItem onClick={handleChangeStatus}>Change Status</MenuItem>
        )}
        {userPermissions.canManage && (
          <MenuItem
            onClick={handleDeleteClick}
            className="danger"
          >Delete User</MenuItem>
        )}
      </Menu>

      {/* Status Change Confirmation Dialog */}
      <Dialog
        open={confirmStatusChangeOpen}
        onClose={() => setConfirmStatusChangeOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="text-foreground">
          Confirm Status Change
        </DialogTitle>
        <DialogContent>
          <Typography className="text-muted-foreground">
            Are you sure you want to {menuUser?.isActive !== false ? 'deactivate' : 'activate'} user{' '}
            <strong>{`"`}{menuUser?.user_metadata?.full_name || menuUser?.email}{`"`}</strong>{`?`}
          </Typography>
        </DialogContent>
        <DialogActions className="gap-2 p-4">
          <Button
            onClick={() => setConfirmStatusChangeOpen(false)}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmStatusChange}
            variant="contained"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {menuUser?.isActive !== false ? 'Deactivate' : 'Activate'} User
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="text-foreground">
          Confirm Delete
        </DialogTitle>
        <DialogContent>
          <Typography className="text-muted-foreground">
            Are you sure you want to delete user <strong>{`"`}{menuUser?.user_metadata?.full_name || menuUser?.email}{`"`}</strong>{`?`}
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions className="gap-2 p-4">
          <Button
            onClick={() => setConfirmDeleteOpen(false)}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            color="error"
            onClick={handleConfirmDelete}
            variant="contained"
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            Delete User
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AdminUserPage;