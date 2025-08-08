
// AdminManagerPage.tsx
import * as React from "react";
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

const AdminManagerPage = () => {
  const subscriptionList = [
    { srNo: "01", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "02", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Not Active" },
    { srNo: "03", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "04", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "05", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "06", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "07", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Not Active" },
    { srNo: "08", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "09", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
    { srNo: "10", username: "John Doe", emailID: "john.doe@email.com", planeName: "Basic Plan", startDate: "10 Jan 2025", endDate: "31 Dec 2025", status: "Active" },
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
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Subscription &amp; Billing</h2>
        {/* <div className="ml-auto"></div> */}
      </div>
      <div className="wh-box mt-4">
        {/* <h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-3">Subscription &amp; Billing</h3> */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sr No.</TableCell>
                <TableCell>User name</TableCell>
                <TableCell>Email ID</TableCell>
                <TableCell>Plan name</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subscriptionList.map((data, index) => (
                <TableRow key={index}>
                  <TableCell className="!align-middle">{data.srNo}</TableCell>
                  <TableCell className="!align-middle">{data.username}</TableCell>
                  <TableCell className="!align-middle">{data.emailID}</TableCell>
                  <TableCell className="!align-middle">{data.planeName}</TableCell>
                  <TableCell className="!align-middle">{data.startDate}</TableCell>
                  <TableCell className="!align-middle">{data.endDate}</TableCell>
                  <TableCell className="!align-middle">
                    <span className={`inline-flex items-center font-semibold ${data.status === "Active"
                        ? "text-success-500"
                        : "text-error-500"
                      }`}>
                      {data.status}
                    </span>
                  </TableCell>
                  <TableCell>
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
                      <MenuItem>Change status</MenuItem>
                      <MenuItem>Preview</MenuItem>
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
};

export default AdminManagerPage