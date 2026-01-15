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
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Select,
	Button,
	Chip,
	type ChipProps,
	CircularProgress,
	TablePagination,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";

import { useGetHelpsQuery, useUpdateHelpStatusMutation } from "@/store/api/helpCenterApi";
import type { iHelp } from "@/types/helpCenterTypes";
import { usePermissions } from "@/hooks/usePermissions";

const STATUS_BADGE_STYLES: Record<iHelp["status"], ChipProps["color"]> = {
	resolved: "success",
	open: "primary",
	inprogress: "warning",
};

const AdminHelpCenterPage = () => {
	const { getResourcePermissions } = usePermissions();
	const [updateHelpStatus] = useUpdateHelpStatusMutation();
	const [page, setPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const { data, isLoading, isError } = useGetHelpsQuery({
		page,
		limit: rowsPerPage,
	});
	const [loading, setLoading] = useState(false);
	const statusOptions = ["resolved", "open", "inprogress"];

	// Get admin help center permissions
	const adminHelpCenterPermissions = getResourcePermissions("admin-help-center");

	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	// const [selectedHelpId, setSelectedHelpId] = useState<string | null>(null);
	const [selectedHelp, setSelectedHelp] = useState<iHelp | null>(null);

	const [statusDialogOpen, setStatusDialogOpen] = useState(false);
	const [currentStatus, setCurrentStatus] = useState<string>("");

	const helps = data?.data ?? [];
	const pagination = data?.pagination;

	// Check if user has view permissions
	if (!adminHelpCenterPermissions.canView) {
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
						You don&apos;t have permission to view the admin help center.
					</p>
				</div>
			</div>
		);
	}

	const menuOpen = Boolean(anchorEl);

	const handleMenuClick = (event: MouseEvent<HTMLButtonElement>, help: iHelp) => {
		setAnchorEl(event.currentTarget);
		setSelectedHelp(help);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		// setSelectedHelp(null);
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

	// const handleSubmit = async (data: { subject: string; message: string }) => {
	//   setSubmitting(true);
	//   try {
	//     await createHelpTicket(data).unwrap();
	//     setDialogOpen(false);
	//   } catch (error) {
	//     console.error('Error submitting help ticket:', error);
	//   } finally {
	//     setSubmitting(false);
	//   }
	// };

	const handleStatus = (status: string) => {
		setCurrentStatus(status); // default selected status
		setStatusDialogOpen(true);
		handleMenuClose();
	};

	const handleStatusChange = (event: SelectChangeEvent) => {
		setCurrentStatus(event.target.value);
	};

	const handleStatusSave = async () => {
		setLoading(true);
		try {
			await updateHelpStatus({
				ticketId: selectedHelp?.id || "",
				status: currentStatus,
			}).unwrap();
			setStatusDialogOpen(false);
		} catch (error) {
			// Optional: show error
			console.error("Failed to update status:", error);
			setStatusDialogOpen(false);
		} finally {
			setLoading(false);
		}
	};

	return (
		<>
			<Dialog
				open={statusDialogOpen}
				onClose={() => setStatusDialogOpen(false)}
				maxWidth="md"
				PaperProps={{
					sx: {
						minHeight: "250px",
						width: "100%",
						maxWidth: 300,
					},
				}}
			>
				<DialogTitle>Update Ticket Status</DialogTitle>
				<DialogContent>
					<div className="select-option-img">
						<Select
							fullWidth
							value={currentStatus}
							onChange={handleStatusChange}
							className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800"
						>
							{statusOptions.map((status) => (
								<MenuItem key={status} value={status} disabled={status === currentStatus}>
									{status === "inprogress"
										? "In Progress"
										: status.charAt(0).toUpperCase() + status.slice(1)}
								</MenuItem>
							))}
						</Select>
					</div>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
					<Button onClick={handleStatusSave} variant="contained" color="primary" disabled={loading}>
						{loading ? <CircularProgress size={20} color="inherit" /> : "Update"}
					</Button>
					{/* <Button onClick={handleStatusSave} variant="contained" color="primary">
          Update
        </Button> */}
				</DialogActions>
			</Dialog>

			<div className="space-y-8">
				{/* Page Header */}
				<div className="flex justify-between items-start">
					<div className="space-y-1">
						<h1 className="text-2xl font-semibold text-foreground tracking-tight">Admin Help Center</h1>
						<p className="text-sm text-muted-foreground">
							{adminHelpCenterPermissions.canManage
								? "Manage and respond to user support tickets from across the platform."
								: "View user support tickets and track their status."}
						</p>
					</div>
					{/* {adminHelpCenterPermissions.canManage && (
						<div className="flex gap-2">
							<button className="px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-sm transition">
								Export Reports
							</button>
							<button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 transition-colors">
								Bulk Actions
							</button>
						</div>
					)} */}
				</div>

				<div className="wh-box mt-4">
					{/* Admin Help Center Statistics */}
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
						<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
							<div className="flex items-center">
								<div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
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
											d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
								</div>
								<div className="ml-4">
									<p className="text-sm font-medium text-gray-600 dark:text-gray-400">
										Total Tickets
									</p>
									<p className="text-2xl font-semibold text-gray-900 dark:text-white">
										{pagination?.total}
									</p>
								</div>
							</div>
							<div className="ml-4">
								<p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tickets</p>
								<p className="text-2xl font-semibold text-gray-900 dark:text-white">
									{pagination?.total}
								</p>
							</div>
						</div>
					</div>

					<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
						<div className="flex items-center">
							<div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
								<svg
									className="w-5 h-5 text-red-600 dark:text-red-400"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
									/>
								</svg>
							</div>
							<div className="ml-4">
								<p className="text-sm font-medium text-gray-600 dark:text-gray-400">Open</p>
								<p className="text-2xl font-semibold text-gray-900 dark:text-white">
									{helps.filter((h) => h.status === "open").length}
								</p>
							</div>
						</div>
					</div>

					<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
						<div className="flex items-center">
							<div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
								<svg
									className="w-5 h-5 text-yellow-600 dark:text-yellow-400"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
							<div className="ml-4">
								<p className="text-sm font-medium text-gray-600 dark:text-gray-400">Inprogress</p>
								<p className="text-2xl font-semibold text-gray-900 dark:text-white">
									{helps.filter((h) => h.status === "inprogress").length}
								</p>
							</div>
						</div>
					</div>

					<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
						<div className="flex items-center">
							<div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
								<svg
									className="w-5 h-5 text-green-600 dark:text-green-400"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
							<div className="ml-4">
								<p className="text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
								<p className="text-2xl font-semibold text-gray-900 dark:text-white">
									{/* {Math.floor(helps.filter((h) => h.status === "resolved").length * 0.3)} */}
									{helps.filter((h) => h.status === "resolved").length}
								</p>
							</div>
						</div>
					</div>
				</div>

				<div className="wh-box mt-4">
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell className="whitespace-nowrap">Sr No.</TableCell>
									<TableCell className="whitespace-nowrap">Ticket ID</TableCell>
									<TableCell>User</TableCell>
									<TableCell>Subject</TableCell>
									{/* <TableCell>Priority</TableCell> */}
									<TableCell>Status</TableCell>
									<TableCell className="whitespace-nowrap">Date Submitted</TableCell>
									<TableCell>Action</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={8} align="center">
											Loading...
										</TableCell>
									</TableRow>
								) : isError ? (
									<TableRow>
										<TableCell colSpan={8} align="center">
											Failed to load help data.
										</TableCell>
									</TableRow>
								) : helps.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} align="center">
											No help tickets found.
										</TableCell>
									</TableRow>
								) : (
									helps.map((help, index) => {
										// Mock additional data for admin view
										// const priority = ["High", "Medium", "Low"][Math.floor(Math.random() * 3)];
										// const userName = ["John Doe", "Jane Smith", "Mike Johnson", "Sarah Wilson"][
										// 	Math.floor(Math.random() * 4)
										// ];

										return (
											<TableRow
												key={help.id}
												className={
													help?.unreadForAdmin > 0 ? "bg-blue-50 dark:bg-blue-900/10" : ""
												}
											>
												<TableCell>{index + 1}</TableCell>
												<TableCell className="font-mono text-sm">
													{help.id.slice(0, 8)}...
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														{/* <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
															{userName
																.split(" ")
																.map((n) => n[0])
																.join("")}
														</div> */}
														<span className="font-medium">{help?.userId}</span>
													</div>
												</TableCell>
												<TableCell className="max-w-xs">
													<div
														className="flex items-center gap-2 truncate"
														title={help.subject}
													>
														<span
															className={`truncate ${
																help.unreadForAdmin > 0
																	? "font-semibold text-gray-900 dark:text-white"
																	: "text-gray-800 dark:text-gray-200"
															}`}
														>
															{help.subject}
														</span>

														{help.unreadForAdmin > 0 && (
															<Chip
																label={`${help.unreadForAdmin}`}
																size="small"
																color="error"
																sx={{
																	height: 18,
																	fontSize: "11px",
																	fontWeight: 600,
																	borderRadius: "999px",
																}}
															/>
														)}
													</div>
												</TableCell>

												{/* <TableCell>
													<span
														className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
															priority === "High"
																? "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400"
																: priority === "Medium"
																	? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400"
																	: "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400"
														}`}
													>
														{priority}
													</span>
												</TableCell> */}
												<TableCell>
													{/* <span className={`font-semibold ${STATUS_BADGE_STYLES[help.status]}`}>
                          {help.status === 'inprogress'
                            ? 'In Progress'
                            : help.status.charAt(0).toUpperCase() + help.status.slice(1)}
                        </span> */}
													<Chip
														label={
															help.status === "inprogress"
																? "In Progress"
																: help.status.charAt(0).toUpperCase() +
																	help.status.slice(1)
														}
														size="small"
														color={STATUS_BADGE_STYLES[help.status]}
													/>
												</TableCell>
												<TableCell className="text-sm text-gray-600 dark:text-gray-400">
													{formatDate(help.createdAt)}
												</TableCell>
												<TableCell>
													<button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
														onClick={(e) => handleMenuClick(e, help)}
														aria-controls={menuOpen ? "basic-menu" : undefined}
														aria-haspopup="true"
														aria-expanded={menuOpen ? "true" : undefined}
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button>
												</TableCell>
											</TableRow>
										);
									})
								)}
							</TableBody>
						</Table>
					</TableContainer>

					<Menu
						anchorEl={anchorEl}
						open={menuOpen}
						onClose={handleMenuClose}
						anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
						transformOrigin={{ vertical: "bottom", horizontal: "right" }}
					>
						{selectedHelp
							? [
									<MenuItem
										key="view-chat"
										component={Link}
										to={`/dashboard/need-help/chat/${selectedHelp.id}`}
										onClick={handleMenuClose}
									>
										View Chat
									</MenuItem>,

									...(adminHelpCenterPermissions.canManage
										? [
												// <MenuItem key="assign" onClick={handleMenuClose}>
												// 	Assign Agent
												// </MenuItem>,
												// <MenuItem key="priority" onClick={handleMenuClose}>
												// 	Change Priority
												// </MenuItem>,
												<MenuItem
													key="status"
													onClick={() => handleStatus(selectedHelp.status)}
												>
													Update Status
												</MenuItem>,
												// <MenuItem
												// 	key="archive"
												// 	onClick={handleMenuClose}
												// 	className="text-red-600"
												// >
												// 	Archive Ticket
												// </MenuItem>,
											]
										: []),
								]
							: null}
					</Menu>

					{/* View-only message */}
					{!adminHelpCenterPermissions.canManage && (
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
								You have read-only access to admin help center. Contact your administrator to request
								management permissions.
							</p>
						</div>
					)}

					{/* Admin-specific help features would go here */}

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
			</div>
		</>
	);
};

export default AdminHelpCenterPage;
