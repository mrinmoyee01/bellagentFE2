
// AdminUserSubscriptionPage.tsx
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

import { usePermissions } from "@/hooks/usePermissions";

const AdminUserSubscriptionPage = () => {
  const { getResourcePermissions } = usePermissions();
  
  // Get user subscription permissions
  const userSubscriptionPermissions = getResourcePermissions('user-subscriptions');

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  // Check if user has view permissions
  if (!userSubscriptionPermissions.canView) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You don&apos;t have permission to view user subscriptions.
          </p>
        </div>
      </div>
    );
  }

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
                    {userSubscriptionPermissions.canView && (
                      <>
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
                          {userSubscriptionPermissions.canManage && (
                            <MenuItem>Change status</MenuItem>
                          )}
                          <MenuItem>Preview</MenuItem>
                        </Menu>
                      </>
                    )}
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

export default AdminUserSubscriptionPage