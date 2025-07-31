import {
  Box,
  Grid,
  Paper,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Typography,
  useTheme,
} from "@mui/material";
import { Users, ShoppingCart, Package, DollarSign } from "lucide-react";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

export default function AdminDashboardPage() {
  const theme = useTheme();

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
  ];

  return (
    <AdminLayout title="Dynamic" showLogout={true}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>
      
      <Grid container spacing={2}>
        {stats.map(({ icon, label, value }) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={1} sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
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
    </AdminLayout>
  );
}