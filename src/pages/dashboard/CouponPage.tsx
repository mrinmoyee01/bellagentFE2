// AdminPlanPage.tsx
import {
	Typography,
	Box,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Menu,
	MenuItem,
	TextField,
	Select,
} from "@mui/material";
import { CreditCard, Package, TrendingUp, DollarSign } from "lucide-react";
import React, { useState } from "react";

import { usePermissions } from "@/hooks/usePermissions";

const CouponPage = () => {
	const { getResourcePermissions } = usePermissions();
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [, setSelectedPlan] = useState<any>(null);

	// Get plan permissions
	const planPermissions = getResourcePermissions("user-subscriptions");

	// Check if user has view permissions
	if (!planPermissions.canView) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center">
					<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg
							className="w-8 h-8 text-red-600 dark:text-red-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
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
			trend: "Active subscription plans",
		},
		{
			title: "Most Popular",
			value: "Pro Plan",
			icon: <TrendingUp size={24} color="#2e7d32" />,
			trend: "68% of subscribers",
		},
		{
			title: "Monthly Revenue",
			value: "$24,580",
			icon: <DollarSign size={24} color="#ed6c02" />,
			trend: "+15% from last month",
		},
		{
			title: "Plan Changes",
			value: "184",
			icon: <CreditCard size={24} color="#9c27b0" />,
			trend: "This month",
		},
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
				<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">
					Coupon
					{/* <small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">
						Manage subscription plans, pricing tiers, and monitor plan performance metrics.
					</small> */}
				</h2>
			</div>

			<div className="wh-box mt-6">
				<h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-4">
					Create New Coupon
				</h3>
				<div className="mt-6">
					{/* -------- Coupon Name: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Coupon Name:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<TextField value={""} fullWidth size="small" className="field" />
						</div>
					</div>

					{/* -------- Coupon Duration: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Coupon Duration:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<Select
								// value={selectedValue}
								displayEmpty
								className="field"
							>
								<MenuItem value="Once">Once</MenuItem>
								<MenuItem value="Multiple">Multiple</MenuItem>
							</Select>
						</div>
					</div>

					{/* -------- Discount Type: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Discount Type:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<Select
								// value={selectedValue}
								displayEmpty
								className="field"
							>
								<MenuItem value="Once">Amount</MenuItem>
								<MenuItem value="Multiple">Percentage</MenuItem>
							</Select>
						</div>
					</div>

					{/* -------- Coupon Amount: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Coupon Amount:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<TextField value={""} fullWidth size="small" className="field" />
						</div>
					</div>

					{/* -------- Eligible: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Eligible for First Time Only:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<Select
								// value={selectedValue}
								displayEmpty
								className="field"
							>
								<MenuItem value="Once">Yes</MenuItem>
								<MenuItem value="Multiple">No</MenuItem>
							</Select>
						</div>
					</div>

					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="hidden sm:flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">&nbsp;</div>
						<div className="flex gap-4 w-full sm:w-[512px] justify-end">
							<button className="site-btn border-btn gray">Cancel</button>
							<button className="site-btn">Submit</button>
						</div>
					</div>
				</div>
			</div>

			{/* Table */}
			<div className="wh-box mt-6">
				<h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-4">
					All Coupons
				</h3>
				<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] dark:bg-gray-800 overflow-auto">
					<TableContainer>
						<Table className="default v3 mobile-view no-vertical-border">
							<TableHead>
								<TableRow>
									<TableCell>Coupon Name</TableCell>
									<TableCell>Coupon Duration</TableCell>
									<TableCell>Discount Type</TableCell>
									<TableCell>Coupon Amount</TableCell>
									<TableCell className="sm:w-46">Eligible for First Time Only</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								<TableRow>
									<TableCell>
										<span className="font-medium text-gray-900 dark:text-white md:text-nowrap">
											#24868864 - Coupon Name
										</span>
									</TableCell>
									<TableCell data-th={`Coupon Duration: `}>Once</TableCell>

									<TableCell data-th={`Discount Type: `}>Percentage</TableCell>

									<TableCell data-th={`Coupon Amount: `}>$120.24</TableCell>

									<TableCell data-th={`Eligible for First Time Only: `}>Yes</TableCell>
								</TableRow>

								<TableRow>
									<TableCell>
										<span className="font-medium text-gray-900 dark:text-white md:text-nowrap">
											#24868864 - Coupon Name
										</span>
									</TableCell>
									<TableCell data-th={`Coupon Duration: `}>Once</TableCell>

									<TableCell data-th={`Discount Type: `}>Percentage</TableCell>

									<TableCell data-th={`Coupon Amount: `}>$120.24</TableCell>

									<TableCell data-th={`Eligible for First Time Only: `}>Yes</TableCell>
								</TableRow>

								<TableRow>
									<TableCell>
										<span className="font-medium text-gray-900 dark:text-white md:text-nowrap">
											#24868864 - Coupon Name
										</span>
									</TableCell>
									<TableCell data-th={`Coupon Duration: `}>Once</TableCell>

									<TableCell data-th={`Discount Type: `}>Percentage</TableCell>

									<TableCell data-th={`Coupon Amount: `}>$120.24</TableCell>

									<TableCell data-th={`Eligible for First Time Only: `}>Yes</TableCell>
								</TableRow>

								<TableRow>
									<TableCell>
										<span className="font-medium text-gray-900 dark:text-white md:text-nowrap">
											#24868864 - Coupon Name
										</span>
									</TableCell>
									<TableCell data-th={`Coupon Duration: `}>Once</TableCell>

									<TableCell data-th={`Discount Type: `}>Percentage</TableCell>

									<TableCell data-th={`Coupon Amount: `}>$120.24</TableCell>

									<TableCell data-th={`Eligible for First Time Only: `}>Yes</TableCell>
								</TableRow>

								{/* <TableRow>
									<TableCell colSpan={5}>
										<span className="block w-full text-center py-6 text-gray-600 dark:text-gray-400 font-semibold">
											No data found
										</span>
									</TableCell>
								</TableRow> */}
							</TableBody>
						</Table>
					</TableContainer>
					{/* PAGINATION */}
					<div className="flex items-center justify-between px-4 py-3 ">
						<p className="text-sm text-gray-500 dark:text-gray-400">Page 1 of 12</p>

						<div className="flex gap-3">
							<button className="site-btn sm border-btn gray">Previous</button>

							<button className="site-btn sm border-btn gray">Next</button>
						</div>
					</div>
				</div>
			</div>

			{/* Context Menu */}
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={handleMenuClose}
				anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
				transformOrigin={{ vertical: "bottom", horizontal: "right" }}
			>
				<MenuItem onClick={handleMenuClose}>{planPermissions.canManage ? "Edit" : "View"}</MenuItem>
				{planPermissions.canManage && (
					<>
						<MenuItem onClick={handleMenuClose}>Duplicate</MenuItem>
						<MenuItem onClick={handleMenuClose} className="danger">
							Delete
						</MenuItem>
					</>
				)}
			</Menu>
		</>
	);
};

export default CouponPage;
