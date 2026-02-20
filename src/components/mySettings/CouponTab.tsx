import {
	MenuItem,
	Select,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
} from "@mui/material";

const CouponTab = () => {
	return (
		<>
			<div className="flex flex-wrap gap-4">
				{/* Page Title */}
				<div className="flex flex-col">
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Coupon</h3>
					{/* <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						Manage your payment methods and view invoices
					</p> */}
				</div>
				<div className="ml-auto inline-flex items-center gap-2">
					<button className="site-btn border-btn gray v2">Cancel</button>
					<button className="site-btn">Save</button>
				</div>
			</div>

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

				{/* -------- Preview: -------- */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-start w-full sm:w-[280px] sm:pr-4">
						<label className="field-label md:mb-0">Preview:</label>
					</div>
					<div className="flex gap-5 w-full flex-1">
						<div className="w-full sm:border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] dark:bg-gray-800 overflow-auto">
							<TableContainer>
								<Table className="default v3 mobile-view no-vertical-border">
									<TableHead>
										<TableRow>
											<TableCell>Coupon Name</TableCell>
											<TableCell>Coupon Duration</TableCell>
											<TableCell>Discount Type</TableCell>
											<TableCell>Coupon Amount</TableCell>
											<TableCell>Eligible for First Time Only</TableCell>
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
							<div className="flex items-center justify-between px-4 py-3 border-t border-t-[#E9EAEB] dark:border-t-gray-600">
								<p className="text-sm text-gray-500 dark:text-gray-400">Page 1 of 12</p>

								<div className="flex gap-3">
									<button className="site-btn sm border-btn gray">Previous</button>

									<button className="site-btn sm border-btn gray">Next</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default CouponTab;
