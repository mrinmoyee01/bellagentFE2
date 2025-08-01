
// AdminManagerPage.tsx
import { Typography, Paper } from "@mui/material";

const AdminManagerPage = () => {
  return (
    <>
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
    </>
  );
};

export default AdminManagerPage