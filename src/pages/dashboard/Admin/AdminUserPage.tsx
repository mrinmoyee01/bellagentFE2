import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  Paper,
} from "@mui/material";
import { Bell, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/ButtonVariants";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} from "@/store/api/userApi";
import { useGetRolesQuery } from "@/store/api/rolePermissionApi";
import CreateOrUpdateUserModal from "@/components/Admin/user/modals/CreateOrUpdateUserModal";

const drawerWidth = 240;

const UserPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { data: users = [], isLoading, refetch } = useGetUsersQuery();
  const { data: roles = [] } = useGetRolesQuery();

  // console.log(users)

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
    <Box sx={{ display: "flex" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            bgcolor: theme.palette.background.paper,
          },
        }}
      >
        <Toolbar>
          <Typography variant="h6">Admin Panel</Typography>
        </Toolbar>
        <Divider />
        <List>
          {adminMenuList.map(({ text, icon, to }) => (
            <ListItem key={text} disablePadding>
              <ListItemButton
                onClick={() => navigate(to)}
                selected={location.pathname === to}
                sx={{ "&.Mui-selected": { backgroundColor: theme.palette.action.selected } }}
              >
                <ListItemIcon>{icon}</ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, bgcolor: theme.palette.background.default, minHeight: "100vh" }}>
        <AppBar position="fixed" color="inherit" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <IconButton>
              <Avatar alt={user?.email || "User"} src={`https://ui-avatars.com/api/?name=${user?.email}`} />
            </IconButton>
            <IconButton>
              <Bell />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Toolbar />
        <Box sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h4">User Management</Typography>
            <Button onClick={() => { setSelectedUser(null); setShowModal(true); }}>Add New User</Button>
          </Box>

          <Paper elevation={2} sx={{ p: 2 }}>
            {isLoading ? (
              <Typography>Loading users...</Typography>
            ) : users.length === 0 ? (
              <Typography color="text.secondary">No users found.</Typography>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 px-4">Full Name</th>
                    <th className="py-2 px-4">Email</th>
                    <th className="py-2 px-4">Phone</th>
                    <th className="py-2 px-4">Role</th>
                    <th className="py-2 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u: any) => (
                    <tr key={u.id} className="border-b hover:bg-gray-50 dark:hover:bg-neutral-700">
                      <td className="py-2 px-4">{u?.user_metadata?.fullName}</td>
                      <td className="py-2 px-4">{u?.email}</td>
                      <td className="py-2 px-4">{u?.user_metadata?.phone || u?.phone}</td>
                      <td className="py-2 px-4">
                        {
                          roles.find(role => role.id === u?.app_roles?.[0])?.name || "-"
                        }
                      </td>
                      <td className="py-2 px-4 text-right">
                        <IconButton onClick={(e) => handleMenuOpen(e, u)}>
                          <MoreVertical size={18} />
                        </IconButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Paper>

          {showModal && (
            <CreateOrUpdateUserModal
              onClose={() => { setShowModal(false); setSelectedUser(null); }}
              onSave={handleSave}
              user={selectedUser}
              roles={roles}
            />
          )}

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            <MenuItem onClick={handleEdit}>Edit</MenuItem>
            <MenuItem onClick={handleDeleteClick}>Delete</MenuItem>
          </Menu>

          <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>
              <Typography>
                Are you sure you want to delete user "{menuUser?.user_metadata?.fullName}"?
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmDeleteOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button color="error" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
    </Box>
  );
};

export default UserPage;
