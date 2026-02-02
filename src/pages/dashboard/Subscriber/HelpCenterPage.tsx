import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import {
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Menu,
	MenuItem,
	Chip,
	type ChipProps,
	Tooltip,
	TablePagination,
} from "@mui/material";

import AddHelpDialog from "@/components/ui/AddHelpDialog";
import { useCreateHelpMutation, useGetHelpsQuery } from "@/store/api/helpCenterApi";
import type { iHelp } from "@/types/helpCenterTypes";
import { usePermissions } from "@/hooks/usePermissions";

const STATUS_BADGE_STYLES: Record<iHelp["status"], ChipProps["color"]> = {
	resolved: "success",
	open: "primary",
	inprogress: "warning",
};

const HelpCenterPage = () => {
	const { getResourcePermissions } = usePermissions();
	const [page, setPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const { data, isLoading, isError } = useGetHelpsQuery({
		page,
		limit: rowsPerPage,
	});
	const [createHelpTicket] = useCreateHelpMutation();

	// Get help center permissions
	const helpCenterPermissions = getResourcePermissions("help-center");

	const [dialogOpen, setDialogOpen] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedHelpId, setSelectedHelpId] = useState<string | null>(null);

	const helps = data?.data ?? [];
	const pagination = data?.pagination;

	// Check if user has view permissions
	if (!helpCenterPermissions.canView) {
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
						You don&apos;t have permission to view the help center.
					</p>
				</div>
			</div>
		);
	}

	const menuOpen = Boolean(anchorEl);

	const handleMenuClick = (event: MouseEvent<HTMLButtonElement>, helpId: string) => {
		setAnchorEl(event.currentTarget);
		setSelectedHelpId(helpId);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		setSelectedHelpId(null);
	};

	const formatDate = (input: string | Date) => {
		const date = typeof input === "string" ? new Date(input) : input;
		const day = date.getDate();
		const month = date.toLocaleString("en-US", { month: "long" });
		const year = date.getFullYear();

		const getOrdinalSuffix = (n: number) => {
			if (n > 3 && n < 21) return "th";
			switch (n % 10) {
				case 1:
					return "st";
				case 2:
					return "nd";
				case 3:
					return "rd";
				default:
					return "th";
			}
		};

		return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
	};

	const handleSubmit = async (data: { subject: string; message: string }) => {
		setSubmitting(true);
		try {
			await createHelpTicket(data).unwrap();
			setDialogOpen(false);
		} catch (error) {
			console.error("Error submitting help ticket:", error);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="space-y-4">
			{/* Page Header */}
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold">
					Help Center
					{/* <small className="block w-full font-normal text-[13px] leading-[17px] mt-1">
						{helpCenterPermissions.canManage
							? "Submit and manage your support tickets and get help from our team."
							: "View your support tickets and track their progress."}
					</small> */}
				</h2>
				{/* <div className="ml-auto">
					{helpCenterPermissions.canManage && (
						<button
							type="button"
							onClick={() => setDialogOpen(true)}
							className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none whitespace-nowrap"
						>
							New Ticket
						</button>
					)}
				</div> */}
			</div>

			<div className="block bg-brand-100 dark:bg-[#2c2544] rounded-xl p-5 text-gray-700 dark:text-gray-400 text-sm leading-[18px] font-normal">
				<span className="block font-medium mb-1.5 last:mb-0 text-lg leading-[24px]">
					Have a question or need help with your ticket?
				</span>
				You can raise a ticket or ask any support related questions by emailing us at{" "}
				<a href="mailto:support@bellagent.com" className="text-[var(--brand-600)] dark:text-[var(--brand-500)]">
					support@bellagent.com
				</a>
			</div>

			{/* Help Center Statistics */}
			<div className="grid grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-4">
				<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-2 sm:p-4.5 sm:min-h-24">
					<div className="flex items-center">
						<div className="inline-flex justify-center items-center bg-[var(--brand-50)] dark:bg-blue-900/30 rounded-full w-14 h-14">
							<img
								src="/images/icons/ticket-02.svg"
								alt="ticket-02"
								className="w-7 h-auto dark:filter dark:brightness-0 dark:invert"
							/>
						</div>
						<div className="ml-2 sm:ml-4">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-200">Total Tickets</p>
							<p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
								{pagination?.total}
							</p>
						</div>
					</div>
				</div>

				<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-2 sm:p-4.5 sm:min-h-24">
					<div className="flex items-center">
						<div className="inline-flex justify-center items-center bg-[var(--brand-50)] dark:bg-blue-900/30 rounded-full w-14 h-14">
							<img
								src="/images/icons/check-circle-dark.svg"
								alt="check-circle"
								className="w-7 h-auto dark:filter dark:brightness-0 dark:invert"
							/>
						</div>
						<div className="ml-2 sm:ml-4">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-200">Resolved</p>
							<p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
								{helps.filter((h) => h.status === "resolved").length}
							</p>
						</div>
					</div>
				</div>

				<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-2 sm:p-4.5 sm:min-h-24">
					<div className="flex items-center">
						<div className="inline-flex justify-center items-center bg-[var(--brand-50)] dark:bg-blue-900/30 rounded-full w-14 h-14">
							<img
								src="/images/icons/trend-up-01.svg"
								alt="check-circle"
								className="w-7 h-auto dark:filter dark:brightness-0 dark:invert"
							/>
						</div>
						<div className="ml-2 sm:ml-4">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-200">In Progress</p>
							<p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
								{helps.filter((h) => h.status === "inprogress").length}
							</p>
						</div>
					</div>
				</div>

				<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 p-2 sm:p-4.5 sm:min-h-24">
					<div className="flex items-center">
						<div className="inline-flex justify-center items-center bg-[var(--brand-50)] dark:bg-blue-900/30 rounded-full w-14 h-14">
							<img
								src="/images/icons/message-text-square-02.svg"
								alt="check-circle"
								className="w-7 h-auto dark:filter dark:brightness-0 dark:invert"
							/>
						</div>
						<div className="ml-2 sm:ml-4">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-200">Open</p>
							<p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
								{helps.filter((h) => h.status === "open").length}
							</p>
						</div>
					</div>
				</div>
			</div>

			<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
				<div className="flex flex-wrap gap-4 px-5.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
					<div className="flex flex-col">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tickets</h3>
						<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
							Submit and manage your support tickets and get help from our team.
						</p>
					</div>
					{helpCenterPermissions.canManage && (
						<div className="ml-auto inline-flex items-center gap-2">
							<button type="button" onClick={() => setDialogOpen(true)} className="site-btn">
								New Ticket
							</button>
						</div>
					)}
				</div>
				<div className="">
					<TableContainer>
						<Table className="default v3">
							<TableHead>
								<TableRow>
									<TableCell className="whitespace-nowrap">Reference Numbers</TableCell>
									<TableCell>
										Subject
										<Tooltip arrow placement="right" title="Chat with Bellagent Directly">
											<button className="icon-btn sm -my-2.5 relative top-1 ml-1">
												<img
													src="/images/icons/help-circle.svg"
													alt="help"
													className="default !w-4 dark:filter dark:brightness-0 dark:invert"
												/>
											</button>
										</Tooltip>
									</TableCell>
									<TableCell>Created</TableCell>
									<TableCell>Status</TableCell>
									<TableCell>Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={5} align="center">
											Loading...
										</TableCell>
									</TableRow>
								) : isError ? (
									<TableRow>
										<TableCell colSpan={5} align="center">
											Failed to load help data.
										</TableCell>
									</TableRow>
								) : helps.length === 0 ? (
									<TableRow>
										<TableCell colSpan={5} align="center">
											No help tickets found.
										</TableCell>
									</TableRow>
								) : (
									helps.map((help, index) => (
										<TableRow
											key={help.id}
											className={`align-center ${help?.unreadForUser > 0 ? "bg-blue-50 dark:bg-blue-900/10" : ""}`}
										>
											<TableCell>
												<span className="text-gray-900 font-medium">
													TKT-2025-001{index + 1}
												</span>
											</TableCell>
											{/* <TableCell>
												<span className="block min-w-[160px]">{help.id}</span>
											</TableCell> */}
											<TableCell>
												<div className="flex items-center gap-2 min-w-[180px]">
													{/* <span
														className={
															help.unreadForUser > 0
																? "font-semibold text-gray-900 dark:text-white"
																: "text-gray-800 dark:text-gray-200"
														}
													>
														{help.subject}
													</span> */}
													{help.subject}

													{help.unreadForUser > 0 && (
														<Chip
															label={`${help.unreadForUser} new`}
															size="small"
															color="primary"
															sx={{
																height: 20,
																fontSize: "11px",
																fontWeight: 500,
															}}
														/>
													)}
												</div>
											</TableCell>
											<TableCell className="whitespace-nowrap">
												{formatDate(help.createdAt)}
											</TableCell>

											<TableCell>
												<Chip
													label={
														help.status === "inprogress"
															? "In Progress"
															: help.status.charAt(0).toUpperCase() + help.status.slice(1)
													}
													size="small"
													className="status-chip"
													icon={
														<span
															className={`bg-[var(--success-500)] w-1.5 h-1.5 rounded-full`}
														></span>
													}
													// color={STATUS_BADGE_STYLES[help.status]}
												/>
											</TableCell>
											<TableCell>
												{/* {selectedHelpId && ( */}
												<a
													// component={Link}
													href={`/dashboard/help-center/chat/${selectedHelpId}`}
													// onClick={handleMenuClose}
													className="site-btn sm border-btn gray v2"
												>
													View Ticket
												</a>
												{/* )} */}
												{/* <button
													className="icon-btn"
													onClick={(e) => handleMenuClick(e, help.id)}
													aria-controls={menuOpen ? "basic-menu" : undefined}
													aria-haspopup="true"
													aria-expanded={menuOpen ? "true" : undefined}
												>
													<img
														src="/images/icons/edit-dots-dark-icon.svg"
														alt=""
														className="w-5 dark:brightness-1 dark:invert"
													/>
												</button> */}
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</TableContainer>
				</div>
			</div>

			<Menu
				anchorEl={anchorEl}
				open={menuOpen}
				onClose={handleMenuClose}
				anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
				transformOrigin={{ vertical: "bottom", horizontal: "right" }}
			>
				{selectedHelpId && (
					<MenuItem
						component={Link}
						to={`/dashboard/help-center/chat/${selectedHelpId}`}
						onClick={handleMenuClose}
					>
						View Ticket
					</MenuItem>
				)}
			</Menu>

			{/* View-only message */}
			{!helpCenterPermissions.canManage && (
				<div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
					<div className="flex items-center gap-2">
						<svg
							className="w-5 h-5 text-blue-600 dark:text-blue-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
					</div>
					<p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
						You have read-only access to help tickets. Contact your administrator to submit new tickets.
					</p>
				</div>
			)}

			{helpCenterPermissions.canManage && (
				<AddHelpDialog
					open={dialogOpen}
					onClose={() => setDialogOpen(false)}
					onSubmit={handleSubmit}
					submitting={submitting}
				/>
			)}

			{/* For pagination */}
			{pagination && (
				<TablePagination
					component="div"
					count={pagination.total}
					page={page - 1} // MUI is 0-based
					onPageChange={(_, newPage) => {
						setPage(newPage + 1);
					}}
					rowsPerPage={rowsPerPage}
					onRowsPerPageChange={(event) => {
						setRowsPerPage(parseInt(event.target.value, 10));
						setPage(1); // reset to first page
					}}
					rowsPerPageOptions={[10, 20, 50]}
				/>
			)}
		</div>
	);
};

export default HelpCenterPage;
