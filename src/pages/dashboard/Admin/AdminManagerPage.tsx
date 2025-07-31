
// AdminManagerPage.tsx
import { Typography, Box, Paper } from "@mui/material";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

const AdminManagerPage = () => {
  return (
    <AdminLayout>
      <Typography variant="h4" gutterBottom>
        Manager Dashboard
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Welcome to Manager Dashboard
        </Typography>
        <Typography color="text.secondary">
          This is the manager administration page. You can manage team members, 
          view reports, and oversee daily operations from here.
        </Typography>
      </Paper>
    </AdminLayout>
  );
};

export default AdminManagerPage