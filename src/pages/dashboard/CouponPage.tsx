// AdminCouponPage.tsx
import { useState } from "react";
import {
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	MenuItem,
	TextField,
	Select,
	CircularProgress,
	// IconButton,
} from "@mui/material";
// import DeleteIcon from "@mui/icons-material/Delete";

import {
	useGetCouponsQuery,
	useCreateCouponMutation,
	// useDeleteCouponMutation,
	type CouponFormData,
} from "@/store/api/couponApi";

// import { usePermissions } from "@/hooks/usePermissions";

const CouponPage = () => {
	/* ===============================
	   API Hooks
	=================================*/
	const [page, setPage] = useState(1);
	const [limit] = useState(10);

	const { data, isLoading, isError } = useGetCouponsQuery({
		page,
		limit,
	});
	const totalPages = data ? Math.ceil(data.total / data.limit) : 1;

	const [createCoupon, { isLoading: isCreating }] = useCreateCouponMutation();
	// const [deleteCoupon] = useDeleteCouponMutation();
	// const { getResourcePermissions } = usePermissions();
	const [errors, setErrors] = useState<Partial<Record<keyof CouponFormData, string>>>({});

	/* ===============================
	   Form State
	=================================*/
	const [formData, setFormData] = useState<CouponFormData>({
		couponName: "",
		couponDuration: "once",
		discountType: 1,
		couponAmount: 0,
		isEligibleForFirstTime: true,
	});

	/* ===============================
	   Handlers
	=================================*/

	const validateForm = () => {
		const newErrors: Partial<Record<keyof CouponFormData, string>> = {};

		// Coupon Name
		if (!formData.couponName.trim()) {
			newErrors.couponName = "Coupon name is required";
		} else if (/\s/.test(formData.couponName)) {
			newErrors.couponName = "Coupon name must not contain spaces";
		}

		// Coupon Duration
		if (!formData.couponDuration) {
			newErrors.couponDuration = "Coupon duration is required";
		}

		// Discount Type
		if (formData.discountType === undefined || formData.discountType === null) {
			newErrors.discountType = "Discount type is required";
		}

		// Coupon Amount
		if (!formData.couponAmount || formData.couponAmount <= 0) {
			newErrors.couponAmount = "Coupon amount must be greater than 0";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleChange = <K extends keyof CouponFormData>(field: K, value: CouponFormData[K]) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const handleSubmit = async () => {
		if (!validateForm()) return;
		try {
			await createCoupon(formData).unwrap();
			setFormData({
				couponName: "",
				couponDuration: "once",
				discountType: 1,
				couponAmount: 0,
				isEligibleForFirstTime: true,
			});
			setErrors({});
		} catch (error) {
			console.error("Create failed:", error);
		}
	};

	// const handleDelete = async (id: string) => {
	// 	try {
	// 		await deleteCoupon(id).unwrap();
	// 	} catch (error) {
	// 		console.error("Delete failed:", error);
	// 	}
	// };

	// Get plan permissions
	// const planPermissions = getResourcePermissions("user-subscriptions");

	// Check if user has view permissions
	// if (!planPermissions.canView) {
	// 	return (
	// 		<div className="flex items-center justify-center min-h-[400px]">
	// 			<div className="text-center">
	// 				<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
	// 					<svg
	// 						className="w-8 h-8 text-red-600 dark:text-red-400"
	// 						fill="none"
	// 						stroke="currentColor"
	// 						viewBox="0 0 24 24"
	// 					>
	// 						<path
	// 							strokeLinecap="round"
	// 							strokeLinejoin="round"
	// 							strokeWidth={2}
	// 							d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
	// 						/>
	// 					</svg>
	// 				</div>
	// 				<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
	// 				<p className="text-sm text-gray-600 dark:text-gray-400">
	// 					You don&apos;t have permission to view plans.
	// 				</p>
	// 			</div>
	// 		</div>
	// 	);
	// }

	/* ===============================
	   Render
	=================================*/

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
							<TextField
								label="Coupon Name"
								className="field"
								fullWidth
								size="small"
								value={formData.couponName}
								error={!!errors.couponName}
								helperText={errors.couponName}
								onChange={(e) => handleChange("couponName", e.target.value.replace(/\s/g, ""))}
							/>
						</div>
					</div>

					{/* -------- Coupon Duration: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Coupon Duration:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<Select
								fullWidth
								size="small"
								value={formData.couponDuration}
								displayEmpty
								className="field"
								onChange={(e) => handleChange("couponDuration", e.target.value)}
							>
								<MenuItem value="once">Once</MenuItem>
								{/* <MenuItem value="repeating">Repeating</MenuItem>
								<MenuItem value="forever">Forever</MenuItem> */}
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
								fullWidth
								size="small"
								value={formData.discountType}
								displayEmpty
								className="field"
								onChange={(e) => handleChange("discountType", Number(e.target.value))}
							>
								<MenuItem value={1}>Percentage</MenuItem>
								<MenuItem value={2}>Fixed</MenuItem>
							</Select>
						</div>
					</div>

					{/* -------- Coupon Amount: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Coupon Amount:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							{/* <TextField value={""} fullWidth size="small" className="field" /> */}
							<TextField
								label="Coupon Amount"
								type="number"
								className="field"
								fullWidth
								size="small"
								value={formData.couponAmount}
								error={!!errors.couponAmount}
								helperText={errors.couponAmount}
								onChange={(e) => handleChange("couponAmount", Number(e.target.value))}
							/>
						</div>
					</div>

					{/* -------- Eligible: -------- */}
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label md:mb-0">Eligible for First Time Only:</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<Select
								fullWidth
								size="small"
								value={formData.isEligibleForFirstTime ? 1 : 0}
								displayEmpty
								className="field"
								onChange={(e) => handleChange("isEligibleForFirstTime", Number(e.target.value) === 1)}
							>
								<MenuItem value={1}>Yes</MenuItem>
								<MenuItem value={0}>No</MenuItem>
							</Select>
						</div>
					</div>

					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="hidden sm:flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">&nbsp;</div>
						<div className="flex gap-4 w-full sm:w-[512px] justify-end">
							{/* <button className="site-btn border-btn gray">Cancel</button> */}
							<button className="site-btn" onClick={handleSubmit} disabled={isCreating}>
								{isCreating ? "Creating..." : "Submit"}
							</button>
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
					{isLoading ? (
						<div className="flex justify-center py-10">
							<CircularProgress />
						</div>
					) : isError ? (
						<div className="text-center py-6 text-red-500">Failed to load coupons</div>
					) : (
						<TableContainer>
							<Table>
								<TableHead>
									<TableRow>
										<TableCell>Name</TableCell>
										<TableCell>Duration</TableCell>
										<TableCell>Type</TableCell>
										<TableCell>Amount</TableCell>
										<TableCell>First Time Only</TableCell>
										{/* <TableCell>Action</TableCell> */}
									</TableRow>
								</TableHead>
								<TableBody>
									{data?.data?.length ? (
										data.data.map((coupon) => (
											<TableRow key={coupon.id}>
												<TableCell>{coupon.couponName}</TableCell>
												<TableCell>{coupon.couponDuration}</TableCell>
												<TableCell>
													{coupon.discountType === 1 ? "Percentage" : "Fixed"}
												</TableCell>
												<TableCell>
													{coupon.discountType !== 1
														? `$${coupon.couponAmount}`
														: `${coupon.couponAmount}%`}
												</TableCell>
												<TableCell>{coupon.isEligibleFirstTime ? "Yes" : "No"}</TableCell>
												{/* <TableCell>
												<IconButton
													onClick={() =>
														handleDelete(
															coupon.id
														)
													}
												>
													<DeleteIcon color="error" />
												</IconButton>
											</TableCell> */}
											</TableRow>
										))
									) : (
										<TableRow>
											<TableCell colSpan={6}>
												<div className="text-center py-6">No data found</div>
											</TableCell>
										</TableRow>
									)}
								</TableBody>
							</Table>
						</TableContainer>
					)}
					{/* PAGINATION */}
					<div className="flex items-center justify-between px-4 py-3 ">
						<p className="text-sm text-gray-500 dark:text-gray-400">
							Page {page} of {totalPages}
						</p>

						<div className="flex gap-3">
							<button
								className="site-btn sm border-btn gray"
								disabled={page === 1}
								onClick={() => setPage((prev) => prev - 1)}
							>
								Previous
							</button>

							<button
								className="site-btn sm border-btn gray"
								disabled={page === totalPages}
								onClick={() => setPage((prev) => prev + 1)}
							>
								Next
							</button>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default CouponPage;
