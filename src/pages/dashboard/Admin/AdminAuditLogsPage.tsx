import { Typography, Box } from "@mui/material";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

const AuditLogsPage = () => {
  // ✅ Mocked Audit Logs
  const auditLogs = [
    { timestamp: "22-03-2023", user: "Admin", action: `Created role "Supervisor"` },
    { timestamp: "18-02 14:24", user: "Manager", action: `Assigned role "Manager" to user` },
    { timestamp: "16-02-2023", user: "Admin", action: `Deleted role "Editor"` },
    { timestamp: "18-00 14:48", user: "Manager", action: `Updated role "Viewer"` },
    { timestamp: "23-02-2023", user: "Admin", action: `Unassigned from Manager" from user` },
  ];

  return (
    <AdminLayout>
      <Typography variant="h4" gutterBottom>
        Audit Logs
      </Typography>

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
    </AdminLayout>
  );
};

export default AuditLogsPage;