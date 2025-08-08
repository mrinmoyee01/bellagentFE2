import * as React from "react";
import {
  Box,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  useTheme,
  Chip,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Users, ShoppingCart, Package, DollarSign } from "lucide-react";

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

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Admin Dashboard</h2>
        {/* <div className="ml-auto"></div> */}
      </div>

      <div className="py-4 hidden sm:block">
        <div className="flex flex-wrap -m-2">
          {stats.map(({ icon, label, value }) => (
            <div key={label} className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
              <div className="card-box">
                <span className="icon">{icon}</span>
                <Box>
                  <Typography variant="h6">{value}</Typography>
                  <Typography variant="body2" className="sub-nm">
                    {label}
                  </Typography>
                </Box>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="wh-box mt-4">
        <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Admin Dashboard</h3>
        {/* User table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {["Name", "Email", "Title", "Status", "Role", "Actions"].map((h, idx) => (
                  <TableCell key={h} align={idx === 5 ? "right" : "left"}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u, i) => (
                <TableRow key={i}>
                  <TableCell className="!align-middle">{u.name}</TableCell>
                  <TableCell className="!align-middle">{u.email}</TableCell>
                  <TableCell className="!align-middle">{u.title}</TableCell>
                  <TableCell className="!align-middle">
                    <Chip label={u.status} color="success" size="small" />
                  </TableCell>
                  <TableCell className="!align-middle">
                    <span className="inline-flex items-center font-semibold text-brand-700">
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="!align-middle" align="right">
                    <button
                      className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                      onClick={userDropdownClick}
                      aria-controls={open ? "basic-menu" : undefined}
                      aria-haspopup="true"
                      aria-expanded={open ? "true" : undefined}
                    >
                      <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
                    </button>
                    <Menu
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleClose}
                      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                      transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                    >
                      <MenuItem>EDIT</MenuItem>
                      <MenuItem className="danger">DELETE</MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </>
  );
}