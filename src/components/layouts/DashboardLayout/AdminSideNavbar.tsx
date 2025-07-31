// components/Layout/AdminLayout.tsx
import { type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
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
    Toolbar,
    Typography,
    useTheme,
} from "@mui/material";
import { Bell, LogOut } from "lucide-react";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { logout } from "@/store/slices/authSlice";

const drawerWidth = 240;

interface AdminLayoutProps {
    children: ReactNode;
    title?: string;
    showLogout?: boolean;
}

const AdminLayout = ({ children, title = "Admin Panel", showLogout = false }: AdminLayoutProps) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <Box sx={{ display: "flex" }}>
            {/* Sidebar */}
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
                    <Typography variant="h6">{title}</Typography>
                </Toolbar>
                <Divider />
                <List>
                    {adminMenuList.map(({ text, icon, to }) => (
                        <ListItem key={text} disablePadding>
                            <ListItemButton
                                onClick={() => navigate(to)}
                                selected={location.pathname === to}
                                sx={{
                                    "&.Mui-selected": {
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

                {/* Conditional Logout Section */}
                {showLogout && (
                    <>
                        <Box sx={{ flexGrow: 1 }} />
                        <Divider />
                        <List>
                            <ListItem disablePadding>
                                <ListItemButton onClick={handleLogout}>
                                    <ListItemIcon>
                                        <LogOut size={20} />
                                    </ListItemIcon>
                                    <ListItemText primary="Log Out" />
                                </ListItemButton>
                            </ListItem>
                        </List>
                    </>
                )}
            </Drawer>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    bgcolor: theme.palette.background.default,
                    minHeight: "100vh",
                }}
            >
                {/* Top App Bar */}
                <AppBar
                    position="fixed"
                    color="inherit"
                    sx={{ zIndex: theme.zIndex.drawer + 1 }}
                >
                    <Toolbar sx={{ justifyContent: "space-between" }}>
                        <IconButton>
                            <Avatar
                                alt={user?.email || "User"}
                                src={`https://ui-avatars.com/api/?name=${user?.email}`}
                            />
                        </IconButton>
                        <IconButton>
                            <Bell />
                        </IconButton>
                    </Toolbar>
                </AppBar>

                {/* Content Area */}
                <Toolbar />
                <Box sx={{ p: 3 }}>{children}</Box>
            </Box>
        </Box>
    );
};

export default AdminLayout;