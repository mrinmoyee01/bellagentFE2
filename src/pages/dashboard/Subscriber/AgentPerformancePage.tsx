import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	TextField,
	InputAdornment,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TablePagination,
	Menu,
} from "@mui/material";
import { Search as SearchIcon } from "lucide-react";

import { ConfirmationModal } from "@/components";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";
import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentsQuery, useDeleteAiAgentMutation, useLazyGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { usePermissions } from "@/hooks/usePermissions";
import { useGetTemplatesQuery } from "@/store/api/templateApi";

const AgentPerformancePage = () => {
	const navigate = useNavigate();
	const { getResourcePermissions } = usePermissions();
	const { data: templates } = useGetTemplatesQuery();

	// All hooks must be called before any early returns
	const [page, setPage] = useState(0); // Table pagination starts from 0
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [templateId, setTemplateId] = useState("");
	const [search, setSearch] = useState<string>("");
	const [sortBy, setSortBy] = useState<string>("createdAt");
	const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");

	const [deletingIds, setDeletingIds] = useState<string[]>([]);
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);
	const {
		open: agentLimitModalOpen,
		usage: agentLimitUsage,
		closeModal: closeAgentLimitModal,
		goToUpgrade: goToAgentUpgrade,
		ensureAgentAccess,
	} = useAgentLimitModal();
	const {
		data: paged,
		isLoading,
		isError,
		isFetching,
		refetch,
	} = useGetAiAgentsQuery({
		page: page + 1, // API expects 1-based pagination
		limit: rowsPerPage,
		templateId: templateId || undefined,
		search,
		sortBy,
		sortOrder,
	});
	const agents = paged?.data || [];

	const [deleteAiAgent] = useDeleteAiAgentMutation();
	const [getAIAgentById] = useLazyGetAiAgentQuery();

	// Menu handling functions
	const handleRowMenuOpen = (event: React.MouseEvent<HTMLElement>, agentId: string) => {
		setMenuAnchor(event.currentTarget);
		setSelectedAgentId(agentId);
	};

	const handleMenuClose = () => {
		setMenuAnchor(null);
		setSelectedAgentId(null);
	};

	// Get AI agents permissions
	const aiAgentsPermissions = getResourcePermissions("ai-agents");

	// Check if user has view permissions
	if (!aiAgentsPermissions.canView) {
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
						You don&apos;t have permission to view AI agents.
					</p>
				</div>
			</div>
		);
	}

	const closeConfirm = () => {
		setConfirmOpen(false);
		setToDelete(null);
	};

	const handleConfirmDelete = async () => {
		if (!toDelete) return;
		closeConfirm();
		try {
			setDeletingIds((ids) => [...ids, toDelete.id]);
			await deleteAiAgent(toDelete.id).unwrap();
			refetch();
		} catch (err) {
			console.error("Delete failed", err);
		} finally {
			setDeletingIds((ids) => ids.filter((id) => id !== toDelete.id));
		}
	};

	const handleEdit = async () => {
		if (!selectedAgentId) return;
		handleMenuClose();
		await ensureAgentAccess(async () => {
			const res = await getAIAgentById(selectedAgentId).unwrap();
			if (res && res?.template?.id) {
				navigate(pagePaths.aiAgent.editAiAgent(selectedAgentId, res?.template?.id));
			}
		});
	};

	const handleViewLogs = () => {
		if (!selectedAgentId) return;
		handleMenuClose();
		navigate(pagePaths.aiAgent.showRunsCard3(selectedAgentId));
	};

	// if (isLoading) return <div className="p-8">Loading agents…</div>;
	if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-lg font-semibold">Agent Performance</h2>
				{/* {aiAgentsPermissions.canManage && (
                    <div className="ml-auto" onClick={() => navigate("/dashboard/ai-agents/add")}>
                        <button
                            type="button"
                            className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            + New Agent
                        </button>
                    </div>
                )} */}
			</div>

			{/** =======================
			 *  Summary Cards (Top KPI)
			 *  — Design based on provided screenshot
			 *  — Responsive: 1 / 2 / 3 columns
			 *  ======================= */}
			<div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{/* Inbound lead qualifier Agent */}
				<div className="rounded-2xl border border-violet-200/70 bg-violet-50/60 dark:bg-violet-950/20 p-4 shadow-sm">
					<div className="flex items-start justify-between">
						<div>
							<h3 className="text-gray-900 dark:text-white font-semibold">
								Inbound lead qualifier
								<span className="block">Agent</span>
							</h3>
						</div>
						<span className="inline-flex items-center text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
							Active
						</span>
					</div>

					<div className="mt-4 space-y-3 text-sm">
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Total Interactions</span>
							<span className="font-semibold text-gray-900 dark:text-white">1,248</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Total Channel Active</span>
							<span className="font-semibold text-gray-900 dark:text-white">3</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Leads Synced to CRM</span>
							<span className="font-semibold text-gray-900 dark:text-white">642</span>
						</div>
					</div>

					<div className="mt-5">
						<button
							type="button"
							onClick={() => navigate("/dashboard/subscriber/ai-agents")}
							className="w-full md:w-auto px-4 py-2 text-violet-700 dark:text-violet-300 font-medium rounded-lg bg-white hover:bg-violet-100 dark:bg-transparent dark:hover:bg-violet-900/30 border border-violet-200/70 dark:border-violet-800 transition"
						>
							View Agents
						</button>
					</div>
				</div>

				{/* LI Agents */}
				<div className="rounded-2xl border border-violet-200/70 bg-violet-50/60 dark:bg-violet-950/20 p-4 shadow-sm">
					<div className="flex items-start justify-between">
						<h3 className="text-gray-900 dark:text-white font-semibold">LI Agents</h3>
						<span className="inline-flex items-center text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
							Active
						</span>
					</div>
					<div className="mt-4 space-y-3 text-sm">
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Total Leads uploaded</span>
							<span className="font-semibold text-gray-900 dark:text-white">1,248</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Total Channel Active</span>
							<span className="font-semibold text-gray-900 dark:text-white">3</span>
						</div>
					</div>
					<div className="mt-5">
						<button
							type="button"
							onClick={() => navigate("/dashboard/subscriber/ai-agents")}
							className="w-full md:w-auto px-4 py-2 text-violet-700 dark:text-violet-300 font-medium rounded-lg bg-white hover:bg-violet-100 dark:bg-transparent dark:hover:bg-violet-900/30 border border-violet-200/70 dark:border-violet-800 transition"
						>
							View Agents
						</button>
					</div>
				</div>

				{/* Intercom Leads */}
				<div className="rounded-2xl border border-violet-200/70 bg-violet-50/60 dark:bg-violet-950/20 p-4 shadow-sm">
					<div className="flex items-start justify-between">
						<h3 className="text-gray-900 dark:text-white font-semibold">Intercom Leads</h3>
						<span className="inline-flex items-center text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
							Active
						</span>
					</div>
					<div className="mt-4 space-y-3 text-sm">
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Total Interactions</span>
							<span className="font-semibold text-gray-900 dark:text-white">1,248</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-gray-600 dark:text-gray-300">Leads Transferred to Human</span>
							<span className="font-semibold text-gray-900 dark:text-white">3</span>
						</div>
					</div>
					<div className="mt-5">
						<button
							type="button"
							onClick={() => navigate("/dashboard/subscriber/ai-agents")}
							className="w-full md:w-auto px-4 py-2 text-violet-700 dark:text-violet-300 font-medium rounded-lg bg-white hover:bg-violet-100 dark:bg-transparent dark:hover:bg-violet-900/30 border border-violet-200/70 dark:border-violet-800 transition"
						>
							View Agents
						</button>
					</div>
				</div>
			</div>

			<div className="pt-8">
				<Box className="flex flex-wrap -mx-2 -mt-2 mb-6">
					<div className="w-full md:w-full lg:w-2/5 p-2">
						<TextField
							variant="outlined"
							placeholder="Search agents"
							value={search}
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(0);
							}}
							size="small"
							className="w-full"
							InputProps={{
								startAdornment: (
									<InputAdornment position="start">
										<SearchIcon />
									</InputAdornment>
								),
							}}
						/>
					</div>
					<div className="w-full sm:w-1/3 lg:w-1/5 p-2">
						<FormControl size="small" className="w-full">
							<InputLabel>Template</InputLabel>
							<Select
								value={templateId}
								label="Template"
								onChange={(e) => {
									setTemplateId(e.target.value as string);
									setPage(0);
								}}
							>
								<MenuItem value="">All Templates</MenuItem>
								{(templates || []).map((t: any) => (
									<MenuItem key={t.id} value={t.id}>
										{t.name}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</div>
					<div className="w-1/2 sm:w-1/3 lg:w-1/5 p-2">
						<FormControl size="small" className="w-full">
							<InputLabel>Sort By</InputLabel>
							<Select
								value={sortBy}
								label="Sort By"
								onChange={(e) => {
									setSortBy(e.target.value as string);
									setPage(0);
								}}
							>
								<MenuItem value="createdAt">Created Date</MenuItem>
								<MenuItem value="name">Name</MenuItem>
								<MenuItem value="updatedAt">Updated Date</MenuItem>
							</Select>
						</FormControl>
					</div>
					<div className="w-1/2 sm:w-1/3 lg:w-1/5 p-2">
						<FormControl size="small" className="w-full">
							<InputLabel>Order</InputLabel>
							<Select
								value={sortOrder}
								label="Order"
								onChange={(e) => {
									setSortOrder(e.target.value as "ASC" | "DESC");
									setPage(0);
								}}
							>
								<MenuItem value="ASC">Ascending</MenuItem>
								<MenuItem value="DESC">Descending</MenuItem>
							</Select>
						</FormControl>
					</div>
				</Box>
				{/* Empty state when no agents after search/filter */}
				{/* {!isLoading && !isFetching && agents.length === 0 && ( */}
				{/* <div className="w-full py-12 flex flex-col items-center justify-center text-center"> */}
				{/* simple visual hint */}
				{/* <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4"> */}
				{/* Using existing SearchIcon import */}
				{/* <SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" /> */}
				{/* </div> */}
				{/* <p className="text-gray-700 dark:text-gray-300 font-medium">No data found</p> */}
				{/* {search.trim() && (
							<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try changing your search.</p>
						)} */}
				{/* </div> */}
				{/* )} */}
				<TableContainer>
					<Table>
						<TableHead>
							<TableRow>
								{["Sr No.", "Agent Name", "Template", "Status", "Action"].map((h, idx) => (
									<TableCell key={h} align={idx === 4 ? "right" : "left"}>
										{h}
									</TableCell>
								))}
							</TableRow>
						</TableHead>
						<TableBody>
							{isLoading || isFetching ? (
								<TableRow>
									<TableCell colSpan={5}>Loading…</TableCell>
								</TableRow>
							) : agents.length === 0 ? (
								<TableRow>
									<TableCell colSpan={5}>No agents found.</TableCell>
								</TableRow>
							) : (
								agents.map((aa, i) => (
									<TableRow key={aa.id}>
										<TableCell className="!align-middle">{page * rowsPerPage + i + 1}</TableCell>
										<TableCell className="!align-middle">
											<span className="block min-w-[200px]">{aa.name}</span>
										</TableCell>
										<TableCell className="!align-middle">
											<span className="block min-w-[160px]">{aa.template?.name ?? "—"}</span>
										</TableCell>
										<TableCell className="!align-middle">
											{aa.isPublished ? "Active" : "Inactive"}
										</TableCell>
										<TableCell className="!align-middle" align="right">
											<button
												className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
												onClick={(e) => handleRowMenuOpen(e, aa.id)}
												type="button"
												aria-haspopup="true"
											>
												<img
													src="/images/icons/edit-dots-dark-icon.svg"
													alt=""
													className="w-5 dark:brightness-1 dark:invert"
												/>
											</button>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</TableContainer>

				{/* Pagination Control */}
				<TablePagination
					component="div"
					count={paged?.pagination?.total || 0} // total records from API
					page={page}
					onPageChange={(_, newPage) => setPage(newPage)}
					rowsPerPage={rowsPerPage}
					onRowsPerPageChange={(e) => {
						setRowsPerPage(parseInt(e.target.value, 10));
						setPage(0); // reset to first page when page size changes
					}}
					rowsPerPageOptions={[5, 10, 25, 50]}
				/>
				<Menu
					anchorEl={menuAnchor}
					open={Boolean(menuAnchor)}
					onClose={handleMenuClose}
					anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
					transformOrigin={{ vertical: "top", horizontal: "right" }}
				>
					<MenuItem onClick={handleEdit}>Edit</MenuItem>
					<MenuItem onClick={handleViewLogs}>View Logs</MenuItem>
				</Menu>
			</div>

			<ConfirmationModal
				open={confirmOpen}
				title="Delete AI Agent?"
				description={
					<>
						Are you sure you want to permanently delete <strong>{toDelete?.name}</strong>? This action
						cannot be undone.
					</>
				}
				loading={toDelete ? deletingIds.includes(toDelete.id) : false}
				onConfirm={handleConfirmDelete}
				onCancel={closeConfirm}
			/>
			<AgentLimitModal
				open={agentLimitModalOpen}
				used={agentLimitUsage.used}
				limit={agentLimitUsage.limit}
				onClose={closeAgentLimitModal}
				onUpgrade={goToAgentUpgrade}
			/>
		</>
	);
};

export default AgentPerformancePage;
