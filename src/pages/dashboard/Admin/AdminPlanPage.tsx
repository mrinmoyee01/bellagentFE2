// AdminPlanPage.tsx
import { Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Menu, MenuItem } from "@mui/material";
import { CreditCard, Package, TrendingUp, DollarSign } from "lucide-react";
import React, { useState } from "react";

import { usePermissions } from "@/hooks/usePermissions";

const AdminPlanPage = () => {
  const { getResourcePermissions } = usePermissions();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [, setSelectedPlan] = useState<any>(null);
  
  // Get plan permissions
  const planPermissions = getResourcePermissions('plans');

  // Check if user has view permissions
  if (!planPermissions.canView) {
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
            You don&apos;t have permission to view plans.
          </p>
        </div>
      </div>
    );
  }
  // Sample plan stats
  const planStats = [
    {
      title: "Total Plans",
      value: "5",
      icon: <Package size={24} color="#1976d2" />,
      trend: "Active subscription plans"
    },
    {
      title: "Most Popular",
      value: "Pro Plan",
      icon: <TrendingUp size={24} color="#2e7d32" />,
      trend: "68% of subscribers"
    },
    {
      title: "Monthly Revenue",
      value: "$24,580",
      icon: <DollarSign size={24} color="#ed6c02" />,
      trend: "+15% from last month"
    },
    {
      title: "Plan Changes",
      value: "184",
      icon: <CreditCard size={24} color="#9c27b0" />,
      trend: "This month"
    }
  ];

  // Sample plans data
  const plansList = [
    { id: 1, name: "Basic Plan", price: "$9.99", interval: "month", subscribers: 1234, status: "Active" },
    { id: 2, name: "Pro Plan", price: "$19.99", interval: "month", subscribers: 3456, status: "Active" },
    { id: 3, name: "Enterprise Plan", price: "$49.99", interval: "month", subscribers: 789, status: "Active" },
    { id: 4, name: "Starter Plan", price: "$4.99", interval: "month", subscribers: 567, status: "Inactive" },
  ];

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, plan: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedPlan(plan);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPlan(null);
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Plan Management<small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">Manage subscription plans, pricing tiers, and monitor plan performance metrics.</small></h2>
        <div className="ml-auto">
          {planPermissions.canManage && (
            <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">
              Create Plan
            </button>
          )}
        </div>
      </div>
      {/* Stats */}
      <div className="py-4 hidden sm:block">
        <div className="flex flex-wrap -m-2">
          {planStats.map((stat, index) => (
            <div key={index} className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
              <div className="card-box">
                <span className="icon">{stat.icon}</span>
                <Box>
                  <Typography variant="h6">{stat.value}</Typography>
                  <Typography variant="body2" className="sub-nm">
                    {stat.title}
                  </Typography>
                  <Typography variant="body2" className="sub-sub-nm">
                    {stat.trend}
                  </Typography>
                </Box>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2">
        <div className="flex flex-wrap">
          <div className="w-full lg:w-2/3 xl:w-3/4 pb-6 lg:pb-0 lg:pr-6">
            <div className="wh-box min-h-50 h-full">
              <div className="py-15 flex flex-col flex-1 items-center justify-center text-center max-w-140 mx-auto">
                <h2 className="text-brand-700 dark:text-brand-500 text-[20px] leading-[26px] font-bold">Plan Analytics</h2>
                <p className="text-gray-800 dark:text-gray-300 text-[15px] leading-[20px] mt-2">Plan performance metrics and subscription analytics will be displayed here.</p>
                {planPermissions.canManage && (
                  <div className="flex gap-2 mt-4">
                    <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-medium rounded-[6px] transition cursor-pointer outline-none text-sm">
                      Export Data
                    </button>
                    <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-[6px] transition cursor-pointer outline-none text-sm">
                      Configure Analytics
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div> 
          <div className="w-full lg:w-1/3 xl:w-1/4">
            <div className="wh-box min-h-50 h-full">
              <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Recent Changes<small className="block w-full font-normal text-[13px] leading-[17px] mt-0.5">Latest plan updates and subscription changes.</small></h3>
                {planPermissions.canManage && (
                  <button className="text-brand-600 hover:text-brand-700 text-sm font-medium transition">
                    View All
                  </button>
                )}
              </div>

              <div className="flex flex-col mt-6 relative
                before:absolute before:top-1 before:left-1 before:w-0.5 before:h-full before:border-l before:border-gray-200 dark:before:border-gray-700
              ">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="group flex flex-col relative pl-6 mt-4 [&:first-child]:m-0
                    before:w-2 before:h-2 before:bg-white dark:before:bg-gray-900 before:rounded-full before:absolute before:top-1.25 before:left-0 before:ring-[1.5px] before:ring-[var(--brand-700)]
                  ">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <h3 className="text-gray-700 dark:text-gray-200 text-[14px] leading-[18px] font-semibold">
                          Plan update #{item}
                        </h3>
                        <span className="text-gray-600 dark:text-gray-500 text-[11px] leading-[13px] mt-1">
                          2 hours ago
                        </span>
                      </div>
                      {planPermissions.canManage && (
                        <button className="text-brand-600 hover:text-brand-700 text-xs font-medium transition opacity-0 group-hover:opacity-100">
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plans Table */}
      <div className="wh-box mt-6">
        <h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-4">Subscription Plans</h3>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Plan Name</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Subscribers</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {plansList.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell className="!align-middle">{plan.name}</TableCell>
                  <TableCell className="!align-middle">{plan.price}/{plan.interval}</TableCell>
                  <TableCell className="!align-middle">{plan.subscribers.toLocaleString()}</TableCell>
                  <TableCell className="!align-middle">
                    <span className={`inline-flex items-center font-semibold ${
                      plan.status === "Active" ? "text-success-500" : "text-error-500"
                    }`}>
                      {plan.status}
                    </span>
                  </TableCell>
                  <TableCell className="!align-middle" align="right">
                    {planPermissions.canView && (
                      <button
                        className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                        onClick={(e) => handleMenuClick(e, plan)}
                      >
                        <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MenuItem onClick={handleMenuClose}>
          {planPermissions.canManage ? 'Edit' : 'View'}
        </MenuItem>
        {planPermissions.canManage && (
          <>
            <MenuItem onClick={handleMenuClose}>Duplicate</MenuItem>
            <MenuItem onClick={handleMenuClose} className="danger">Delete</MenuItem>
          </>
        )}
      </Menu>
    </>
  );
};

export default AdminPlanPage;