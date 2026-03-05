import { useState } from "react";
import { Link } from "react-router-dom";
import { TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Tooltip, Chip } from "@mui/material";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

import AddHelpDialog from "@/components/ui/AddHelpDialog";
// eslint-disable-next-line import/order
import { useCreateHelpMutation, useGetHelpsQuery } from "@/store/api/helpCenterApi";
import { usePermissions } from "@/hooks/usePermissions";
import type { iHelp } from "@/types/helpCenterTypes";

const HelpCenterPage = () => {
	const { getResourcePermissions } = usePermissions();
	const [page, setPage] = useState(1);
	const limit = 10;
	const { data, isLoading, isError, isFetching } = useGetHelpsQuery({
		page,
		limit: limit,
	});
	const [createHelpTicket] = useCreateHelpMutation();

	// Get help center permissions
	const helpCenterPermissions = getResourcePermissions("help-center");

	const [dialogOpen, setDialogOpen] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [statusSort, setStatusSort] = useState<"asc" | "desc">("desc");

	const STATUS_ORDER: readonly iHelp["status"][] = ["open", "inprogress", "resolved"] as const;

	const helps = data?.data ?? [];
	const pagination = data?.pagination;

	const totalPages = pagination?.totalPages ?? 1;
	const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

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

	const sortedHelps = [...helps].sort((a, b) => {
		const aIndex = STATUS_ORDER.indexOf(a.status);
		const bIndex = STATUS_ORDER.indexOf(b.status);

		return statusSort === "asc" ? aIndex - bIndex : bIndex - aIndex;
	});

	return (
		<div className="space-y-4">
			{/* Page Header */}
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold">Help Center</h2>
			</div>

			<div className="block bg-brand-100 dark:bg-[var(--brand-900)]/30 rounded-xl p-5 text-gray-700 dark:text-gray-200 text-sm leading-[18px] font-normal">
				<span className="block font-medium mb-1.5 last:mb-0 text-lg leading-[24px]">
					Have a question or need help with your ticket?
				</span>
				You can raise a ticket or ask any support related questions by emailing us at{" "}
				<a href="mailto:support@bellagent.com" className="text-[var(--brand-600)] dark:text-[var(--brand-400)]">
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
				<div className="flex flex-wrap gap-4 p-4 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
					<div className="flex flex-col">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tickets</h3>
						<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.75">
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
				<TableContainer>
					<Table className="default v3">
						<TableHead>
							<TableRow>
								<TableCell className="text-nowrap min-w-80">Number</TableCell>
								<TableCell className="min-w-100">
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
								<TableCell
									className="cursor-pointer select-none"
									onClick={() => setStatusSort((prev) => (prev === "asc" ? "desc" : "asc"))}
								>
									<span className="inline-flex items-center gap-1">
										Status
										<ArrowDown
											size={14}
											className={`transition-transform duration-150 ${
												statusSort === "asc" ? "rotate-180" : ""
											}`}
										/>
									</span>
								</TableCell>
								<TableCell>Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{isLoading || isFetching ? (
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
								sortedHelps.map((help, index) => (
									<TableRow
										key={help.id}
										className={`align-center ${help?.unreadForUser > 0 ? "bg-blue-50 dark:bg-blue-900/10" : ""}`}
									>
										<TableCell>
											<span className="text-gray-900 dark:text-white font-medium">
												{(page - 1) * limit + index + 1}
												{/* {help.id} */}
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
													// resolved = bg-[var(--brand-600)]
													// open = bg-[var(--success-500)]
													// inprogress = bg-[var(--warning-500)]
												}
											/>
										</TableCell>
										<TableCell>
											{/* {selectedHelpId && ( */}
											<Link
												// component={Link}
												to={`/dashboard/help-center/chat/${help.id}`}
												state={{ ref: (page - 1) * limit + index + 1 }}
												// onClick={handleMenuClose}
												className="site-btn sm border-btn gray v2 text-nowrap"
											>
												View Ticket
											</Link>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</TableContainer>

				{!isLoading && helps.length > 0 && (
					<div className="flex items-center justify-between gap-3 px-4 py-3.5 border-t border-t-[#E9EAEB] dark:border-t-gray-600">
						<button
							className="site-btn border-btn gray"
							disabled={page === 1}
							onClick={() => setPage((p) => p - 1)}
						>
							<ArrowLeft size={20} />
							Previous
						</button>
						{/* Page Numbers */}
						<ul className="c-pagination">
							{pages.map((p) => (
								<li key={p}>
									<button
										className={`number ${p === page ? "active" : ""}`}
										onClick={() => setPage(p)}
									>
										{p}
									</button>
								</li>
							))}
						</ul>
						<button
							className="site-btn border-btn gray"
							disabled={page === totalPages}
							onClick={() => setPage((p) => p + 1)}
						>
							Next
							<ArrowRight size={20} />
						</button>
					</div>
				)}
			</div>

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
			{/* {pagination && (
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
			)} */}
		</div>
	);
};

export default HelpCenterPage;
