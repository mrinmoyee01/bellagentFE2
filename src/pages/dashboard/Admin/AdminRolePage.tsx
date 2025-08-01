import { useMemo, useState } from "react";
import { Button } from "@/components/ui/ButtonVariants";
import { MoreVertical, Bell } from "lucide-react";
import CreateOrUpdateRoleModal from "@/components/Admin/role/modals/CreateOrUpdateRoleModal";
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
  Paper,
  Toolbar,
  Typography,
  useTheme,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetPermissionsQuery,
} from "@/store/api/rolePermissionApi";

const drawerWidth = 240;

const RolePage = () => {
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuRole, setMenuRole] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const theme = useTheme();
  const navigate = useNavigate();
  const user = useSelector((st: RootState) => st.auth.user);

  const { data: roles = [], isLoading, refetch } = useGetRolesQuery();
  const { data: permissions = [] } = useGetPermissionsQuery();
  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();
  const [deleteRole] = useDeleteRoleMutation();

  const groupedPermissions = useMemo(() => {
    const grouped: Record<string, { uiName: string; slug: string; permissions: any[] }> = {};

    permissions.forEach((perm) => {
      const match = perm.slug.match(/^admin_([a-z]+)_/);
      if (!match) return;

      const baseKey = `admin_${match[1]}`;
      const uiName = match[1].charAt(0).toUpperCase() + match[1].slice(1);

      if (!grouped[baseKey]) {
        grouped[baseKey] = {
          uiName,
          slug: baseKey,
          permissions: [],
        };
      }

      grouped[baseKey].permissions.push(perm);
    });

    return Object.values(grouped);
  }, [permissions]);

  const handleSave = async (roleData: {
    id?: number;
    name: string;
    slug?: string;
    description?: string;
    permission_ids: string[];
  }) => {
    const payload = {
      name: roleData.name,
      slug: roleData.slug,
      description: roleData.description,
      permission_ids: roleData.permission_ids,
    };

    try {
      if (roleData.id) {
        const { slug, ...updatePayload } = payload;
        await updateRole({ id: String(roleData.id), changes: updatePayload }).unwrap();
        console.log(slug)
      } else {
        await createRole(payload).unwrap();
      }
      await refetch();
    } catch (err) {
      alert("Error saving role");
      console.error(err);
    } finally {
      setShowModal(false);
      setSelectedRole(null);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, role: any) => {
    setAnchorEl(event.currentTarget);
    setMenuRole(role);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuRole(null);
  };

  const handleEdit = () => {
    if (!menuRole?.id) return;
    setSelectedRole({ id: menuRole.id });
    setShowModal(true);
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    console.log("menuRole ==============>>>>>>>  ", menuRole)
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    console.log("menuRole 222222222  ==============>>>>>>>  ", menuRole)
    if (!menuRole?.id) return;
    try {
      await deleteRole(String(menuRole.id)).unwrap();
      await refetch();
    } catch (error) {
      alert("Error deleting role.");
      console.error(error);
    } finally {
      setConfirmDeleteOpen(false);
      setMenuRole(null);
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
          <Typography variant="h4" gutterBottom>
            Role Management
          </Typography>
          <Box display="flex" justifyContent="flex-end" mb={2}>
            <Button onClick={() => { setSelectedRole(null); setShowModal(true); }}>Create Role</Button>
          </Box>

          <Paper elevation={2} sx={{ p: 2 }}>
            {isLoading ? (
              <Typography>Loading roles...</Typography>
            ) : roles.length === 0 ? (
              <Typography color="text.secondary">No roles found.</Typography>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 px-4">Role Name</th>
                    <th className="py-2 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map((role) => (
                    <tr key={role.id} className="border-b hover:bg-gray-50 dark:hover:bg-neutral-700">
                      <td className="py-2 px-4">{role.name}</td>
                      <td className="py-2 px-4 text-right">
                        <IconButton onClick={(e) => handleMenuClick(e, role)}>
                          <MoreVertical size={18} />
                        </IconButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Paper>

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            <MenuItem onClick={handleEdit}>Edit</MenuItem>
            <MenuItem onClick={handleDeleteClick}>Delete</MenuItem>
          </Menu>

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
              <Button color="error" onClick={handleConfirmDelete}>
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>

      {showModal && (
        <CreateOrUpdateRoleModal
          onClose={() => {
            setShowModal(false);
            setSelectedRole(null);
          }}
          onSave={handleSave}
          role={selectedRole}
          availablePermissions={groupedPermissions}
        />
      )}
    </Box>
  );
};

export default RolePage;
