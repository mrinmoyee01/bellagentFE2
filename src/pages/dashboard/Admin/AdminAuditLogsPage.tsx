import {
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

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
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Audit Logs</h2>
        {/* <div className="ml-auto"></div> */}
      </div>

      <div className="wh-box mt-4">
        <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Audit Logs</h3>
        {auditLogs.length === 0 ? (
          <Typography color="text.secondary">No audit logs found.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {auditLogs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell className="!align-middle">{log.timestamp}</TableCell>
                    <TableCell className="!align-middle">{log.user}</TableCell>
                    <TableCell className="!align-middle">{log.action}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </div>
    </>
  );
};

export default AuditLogsPage;