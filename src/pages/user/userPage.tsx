import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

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
} from "@mui/material";

import { Bell, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/ButtonVariants";
import CreateOrUpdateUserModal from "./CreateOrUpdateUserModal";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";

const drawerWidth = 240;

const UserPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);

  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("https://api-staging.bellagent.ai/api/users");
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get("https://api-staging.bellagent.ai/api/roles");
      setRoles(res.data.data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  const handleSave = async (userData: {
    id?: number;
    firstName: string;
    lastName: string;
    email: string;
    roleId: number;
  }) => {
    try {
      if (userData.id) {
        await axios.put(`https://api-staging.bellagent.ai/api/users/${userData.id}`, userData);
      } else {
        await axios.post("https://api-staging.bellagent.ai/api/users", userData);
      }
      await fetchUsers();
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
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    if (!menuUser?.id) return;
    try {
      await axios.delete(`https://api-staging.bellagent.ai/api/users/${menuUser.id}`);
      await fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
    } finally {
      setConfirmDeleteOpen(false);
      setMenuUser(null);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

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
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.action.selected,
                  },
                }}
              >
                <ListItemIcon>{icon}</ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, bgcolor: theme.palette.background.default, minHeight: '100vh' }}>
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
            <Button onClick={() => { setSelectedUser(null); setShowModal(true); }}>
              Add New User
            </Button>
          </Box>

          <Box className="bg-white dark:bg-neutral-800 rounded shadow p-4">
            {loading ? (
              <Typography>Loading users...</Typography>
            ) : users.length === 0 ? (
              <Typography color="text.secondary">No users found.</Typography>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 px-4">First Name</th>
                    <th className="py-2 px-4">Last Name</th>
                    <th className="py-2 px-4">Email</th>
                    <th className="py-2 px-4">Role</th>
                    <th className="py-2 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b hover:bg-gray-50 dark:hover:bg-neutral-700">
                      <td className="py-2 px-4">{u.firstName}</td>
                      <td className="py-2 px-4">{u.lastName}</td>
                      <td className="py-2 px-4">{u.email}</td>
                      <td className="py-2 px-4">{u.role?.name}</td>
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
          </Box>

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
              <Typography>Are you sure you want to delete the user "{menuUser?.firstName} {menuUser?.lastName}"?</Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmDeleteOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button color="error" onClick={handleConfirmDelete}>Delete</Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
    </Box>
  );
};

export default UserPage;
