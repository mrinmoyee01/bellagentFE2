import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "@/store/store";

import {
    Box,
    AppBar,
    Toolbar,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Typography,
    IconButton,
    Avatar,
    Grid,
    Paper,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import {
    Users,
    ShoppingCart,
    Package,
    DollarSign,
    Bell,
    LogOut,
} from "lucide-react";

import adminMenuList from "@/configs/menuConfig";
import { logout } from "@/store/slices/authSlice";

const drawerWidth = 240;
export default function AdminDashboardPage() {
    // const dispatch = useDispatch();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector((st: RootState) => st.auth.user);
    const theme = useTheme();

    const handleLogout = () => {
        dispatch(logout());
    };

    // sample data
    const stats = [
        { icon: <Users size={28} color={theme.palette.primary.main} />, label: "New Users", value: "8,267" },
        { icon: <ShoppingCart size={28} color={theme.palette.primary.main} />, label: "Total Orders", value: "200,521" },
        { icon: <Package size={28} color={theme.palette.primary.main} />, label: "Products Sold", value: "215,542" },
        { icon: <DollarSign size={28} color={theme.palette.primary.main} />, label: "This Month", value: "$677.89" },
    ];

    const users = [
        { name: "John Doe", email: "john@example.com", title: "Software Engineer", status: "Active", role: "Owner" },
        { name: "Oscar Rhys", email: "oscar@example.com", title: "Software Engineer", status: "Active", role: "Owner" },
        // ...more rows
    ];

    return (
        <Box sx={{ display: "flex" }}>
            {/* Sidebar */}
            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: "border-box", bgcolor: theme.palette.background.paper },
                }}
            >
                <Toolbar>
                    <Typography variant="h6" noWrap>
                        Dynamic
                    </Typography>
                </Toolbar>
                <Divider />
                <List>
                    {adminMenuList.map(({ text, icon, to }) => (
                        <ListItem key={text} disablePadding>
                            <ListItemButton onClick={() => navigate(to)}>
                                <ListItemIcon>{icon}</ListItemIcon>
                                <ListItemText primary={text} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>


                {/* Push logout to bottom */}
                <Box sx={{ flexGrow: 1 }} />

                <Divider />
                {/* Logout item */}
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
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, bgcolor: theme.palette.background.default }}>
                <AppBar position="fixed" color="inherit" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
                    <Toolbar sx={{ justifyContent: "space-between" }}>
                        <IconButton sx={{ ml: 1 }}>
                            <Avatar alt={user?.email || ""} src={`https://ui-avatars.com/api/?name=${user?.email}`} />
                        </IconButton>
                        <Box>
                            <IconButton>
                                <Bell />
                            </IconButton>

                        </Box>
                    </Toolbar>
                </AppBar>

                <Toolbar />
                <Box sx={{ p: 3 }}>
                    <Typography variant="h4" gutterBottom>
                        Admin Dashboard
                    </Typography>
                    <Grid container spacing={2}>
                        {stats.map(({ icon, label, value }) => (
                            <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
                                <Paper
                                    elevation={1}
                                    sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}
                                >
                                    {icon}
                                    <Box>
                                        <Typography variant="h6">{value}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {label}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>

                    {/* User table */}
                    <Box sx={{ mt: 4 }}>
                        <TableContainer component={Paper} elevation={1}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        {["Name", "Email", "Title", "Status", "Role", "Actions"].map(h => (
                                            <TableCell key={h} sx={{ fontWeight: "bold" }}>
                                                {h}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {users.map((u, i) => (
                                        <TableRow key={i}>
                                            <TableCell>{u.name}</TableCell>
                                            <TableCell>{u.email}</TableCell>
                                            <TableCell>{u.title}</TableCell>
                                            <TableCell>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        px: 1,
                                                        py: 0.5,
                                                        bgcolor: "success.light",
                                                        color: "success.main",
                                                        borderRadius: 1,
                                                    }}
                                                >
                                                    {u.status}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{u.role}</TableCell>
                                            <TableCell>
                                                <Button size="small">Edit</Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
