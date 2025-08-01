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
    Toolbar,
    Typography,
    useTheme,
} from "@mui/material";
import { Bell } from "lucide-react";

import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";

const drawerWidth = 240;

const AuditLogsPage = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const user = useSelector((state: RootState) => state.auth.user);

    // ✅ Mocked Audit Logs
    const auditLogs = [
        { timestamp: "22-03-2023", user: "Admin", action: `Created role "Supervisor"` },
        { timestamp: "18-02 14:24", user: "Manager", action: `Assigned role "Manager" to user` },
        { timestamp: "16-02-2023", user: "Admin", action: `Deleted role "Editor"` },
        { timestamp: "18-00 14:48", user: "Manager", action: `Updated role "Viewer"` },
        { timestamp: "23-02-2023", user: "Admin", action: `Unassigned from Manager" from user` },
    ];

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

            {/* Main content */}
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
                    <Typography variant="h4" gutterBottom>Audit Logs</Typography>

                    <Box className="bg-white dark:bg-neutral-800 rounded shadow p-4">
                        {auditLogs.length === 0 ? (
                            <Typography color="text.secondary">No audit logs found.</Typography>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-2 px-4">Timestamp</th>
                                        <th className="py-2 px-4">User</th>
                                        <th className="py-2 px-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {auditLogs.map((log, index) => (
                                        <tr key={index} className="border-b hover:bg-gray-50 dark:hover:bg-neutral-700">
                                            <td className="py-2 px-4">{log.timestamp}</td>
                                            <td className="py-2 px-4">{log.user}</td>
                                            <td className="py-2 px-4">{log.action}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default AuditLogsPage;
