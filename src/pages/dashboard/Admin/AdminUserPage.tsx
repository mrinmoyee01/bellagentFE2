import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Menu,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  IconButton,
} from "@mui/material";
import { MoreVertical, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/ButtonVariants";
import type { RootState } from "@/store/store";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} from "@/store/api/userApi";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import CreateOrUpdateUserModal from "@/components/Admin/user/modals/CreateOrUpdateUserModal";

const AdminUserPage = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { data: users = [], isLoading, refetch } = useGetUsersQuery();
  const { data: roles = [] } = useGetRolesQuery();

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const handleSave = async (userData: {
    id?: number;
    fullName: string;
    email: string;
    phone?: string;
    password?: string;
    role: string;
  }) => {
    try {
      const normalizedData = {
        ...userData,
        phone: userData.phone ?? "",
        isActive: true,
      };

      if (userData.id) {
        const { id, ...changes } = normalizedData;
        await updateUser({ id: String(id), changes }).unwrap();
      } else {
        await createUser(normalizedData).unwrap();
      }
      await refetch();
    } catch (err) {
      alert("Error saving user");
      console.error(err);
    } finally {
      setShowModal(false);
      setSelectedUser(null);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, user: any) => {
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
    <Box className="space-y-6">
      {/* Header Section */}
      <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Typography variant="h4" className="font-bold text-foreground">
            User Management
          </Typography>
          <Typography variant="body2" className="text-muted-foreground mt-1">
            Manage system users and their permissions
          </Typography>
        </div>
        <Button 
          onClick={() => { 
            setSelectedUser(null); 
            setShowModal(true); 
          }}
          className="flex items-center gap-2"
        >
          <UserPlus size={18} />
          Add New User
        </Button>
      </Box>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Paper elevation={1} className="p-4">
          <Typography variant="h6" className="text-primary font-semibold">
            {users.length}
          </Typography>
          <Typography variant="body2" className="text-muted-foreground">
            Total Users
          </Typography>
        </Paper>
        <Paper elevation={1} className="p-4">
          <Typography variant="h6" className="text-success font-semibold">
            {users.filter((u: any) => u.isActive !== false).length}
          </Typography>
          <Typography variant="body2" className="text-muted-foreground">
            Active Users
          </Typography>
        </Paper>
        <Paper elevation={1} className="p-4">
          <Typography variant="h6" className="text-info font-semibold">
            {roles.length}
          </Typography>
          <Typography variant="body2" className="text-muted-foreground">
            Available Roles
          </Typography>
        </Paper>
      </div>

      {/* Users Table */}
      <Paper elevation={2} className="overflow-hidden">
        <div className="p-4 border-b bg-muted/50">
          <Typography variant="h6" className="font-semibold">
            Users List
          </Typography>
        </div>
        
        <div className="overflow-x-auto">
          {isLoading ? (
            <Box className="p-8 text-center">
              <Typography>Loading users...</Typography>
            </Box>
          ) : users.length === 0 ? (
            <Box className="p-8 text-center">
              <UserPlus size={48} className="mx-auto text-muted-foreground mb-4" />
              <Typography variant="h6" className="text-muted-foreground mb-2">
                No users found
              </Typography>
              <Typography variant="body2" className="text-muted-foreground mb-4">
                Get started by adding your first user
              </Typography>
              <Button onClick={() => { setSelectedUser(null); setShowModal(true); }}>
                Add First User
              </Button>
            </Box>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/30">
                <tr>
                  <th className="py-3 px-4 text-left font-medium text-muted-foreground">
                    Full Name
                  </th>
                  <th className="py-3 px-4 text-left font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="py-3 px-4 text-left font-medium text-muted-foreground">
                    Phone
                  </th>
                  <th className="py-3 px-4 text-left font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="py-3 px-4 text-left font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="py-3 px-4 text-right font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any, index: number) => (
                  <tr 
                    key={u.id} 
                    className={`border-b hover:bg-muted/50 transition-colors ${
                      index % 2 === 0 ? 'bg-background' : 'bg-muted/20'
                    }`}
                  >
                    <td className="py-3 px-4">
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
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {u?.email}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {u?.user_metadata?.phone || u?.phone || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {roles.find(role => role.id === u?.app_roles?.[0])?.name || 'No Role'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        u.isActive !== false 
                          ? 'bg-success/10 text-success' 
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <IconButton 
                        onClick={(e) => handleMenuOpen(e, u)}
                        size="small"
                        className="hover:bg-muted"
                      >
                        <MoreVertical size={16} />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Paper>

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
        />
      )}

      {/* Context Menu */}
      <Menu 
        anchorEl={anchorEl} 
        open={Boolean(anchorEl)} 
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleEdit} className="flex items-center gap-2">
          <span>Edit User</span>
        </MenuItem>
        <MenuItem 
          onClick={handleDeleteClick} 
          className="flex items-center gap-2 text-destructive hover:text-destructive"
        >
          <span>Delete User</span>
        </MenuItem>
      </Menu>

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
            Are you sure you want to delete user <strong>"{menuUser?.user_metadata?.fullName || menuUser?.email}"</strong>? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions className="gap-2 p-4">
          <Button 
            onClick={() => setConfirmDeleteOpen(false)} 
            variant="outline"
          >
            Cancel
          </Button>
          <Button 
            color="error" 
            onClick={handleConfirmDelete}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            Delete User
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUserPage;