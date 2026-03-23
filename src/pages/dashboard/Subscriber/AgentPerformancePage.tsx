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
import Chip from "@mui/material/Chip";
import { Search as SearchIcon } from "lucide-react";

import { ConfirmationModal } from "@/components";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";
import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentsQuery, useDeleteAiAgentMutation, useLazyGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { usePermissions } from "@/hooks/usePermissions";
import { useGetTemplatesQuery, useGetTemplateMetricsQuery } from "@/store/api/templateApi";

function humanizeMetricKey(key: string) {
	// normalize metric keys like "totalInteractions" -> "Total Interactions"
	return key
		.replace(/_/g, " ")
		.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
		.replace(/\s+/g, " ")
		.trim()
		.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1));
}

const AgentPerformancePage = () => {
	const navigate = useNavigate();
	const { getResourcePermissions } = usePermissions();
	const { data: templates } = useGetTemplatesQuery();

	const {
		data: allTemplateMetrics = [],
		isLoading: isMetricsLoading,
		isError: isMetricsError,
	} = useGetTemplateMetricsQuery();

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
	} = useAgentLimitModal({ autoTrigger: true });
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

	// Get AI Agents permissions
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
						You don&apos;t have permission to view AI Agents.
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

			{/* =======================
			 *  Dynamic Summary Cards (Top KPI)
			 *  ======================= */}
			<div className="mt-8">
				<div className="flex flex-wrap -m-2 lg:-m-4">
					{/* Loading skeletons */}
					{isMetricsLoading &&
						Array.from({ length: 3 }).map((_, i) => (
							<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4" key={`skeleton-${i}`}>
								<div className="rounded-2xl border border-violet-200/70 bg-white dark:bg-violet-950/20 p-4 shadow-sm animate-pulse">
									<div className="h-5 w-2/3 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
									<div className="space-y-3">
										<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded" />
										<div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded" />
										<div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded" />
									</div>
								</div>
							</div>
						))}

					{/* Error state */}
					{isMetricsError && !isMetricsLoading && (
						<div className="col-span-full rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
							Failed to load metrics. Please try again.
						</div>
					)}

					{/* Empty state */}
					{!isMetricsLoading && !isMetricsError && allTemplateMetrics.length === 0 && (
						<div className="col-span-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-transparent p-6 text-center">
							<p className="text-gray-600 dark:text-gray-300 text-sm">No metrics available yet.</p>
						</div>
					)}

					{/* Data cards */}
					{!isMetricsLoading &&
						!isMetricsError &&
						allTemplateMetrics.map((tpl) => (
							<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4" key={tpl.id}>
								<div className="flex flex-col bg-[#F1EDFF] border border-[#BAA3FF] dark:bg-[#2c2544] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5 h-full">
									<div className="flex items-start gap-3">
										<h3 className="text-gray-900 dark:text-white text-[18px] leading-[28px] font-semibold w-full flex-1 pr-3 [word-break:break-word]">
											{tpl.name}
										</h3>
										<Chip label="Active" className="light-green ml-auto" />
										<span className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-600">
											<img alt="" className="w-5" src="/images/icons/dots-vertical.svg" />
										</span>
									</div>
									{tpl.description && (
										<p className="block text-[13px] leading-[17px] text-gray-600 dark:text-gray-300 font-medium mt-3">
											{tpl.description}
										</p>
									)}

									{/* <div className="mt-4 space-y-3 text-sm">
										{Object.entries(tpl.metrics || {}).map(([key, val]) => (
											<div
												key={key}
												className="flex items-center justify-between border-b-1 border-b-[#B8B8B8] m-0 py-2.5"
											>
												<span className="text-sm leading-[18px] text-gray-600 dark:text-gray-300 font-medium">
													{humanizeMetricKey(key)}
												</span>
												<span className="text-sm leading-[18px] text-black dark:text-white font-bold">
													{Number(val) || 5}
												</span>
											</div>
										))}
									</div> */}

									<div className="mt-4 space-y-3 text-sm">
										{["Total Interactions", "Leads Synced To CRM"].map((key) => (
											<div
												key={key}
												className="flex items-center justify-between border-b-1 border-b-[#B8B8B8] m-0 py-2.5"
											>
												<span className="text-sm leading-[18px] text-gray-600 dark:text-gray-300 font-medium">
													{humanizeMetricKey(key)}
												</span>
												<span className="text-sm leading-[18px] text-black dark:text-white font-bold">
													{Math.floor(Math.random() * 10) + 1}
												</span>
											</div>
										))}
									</div>

									<div className="flex flex-wrap items-center gap-2 mt-auto pt-8">
										<button
											type="button"
											// onClick={() => navigate(pagePaths.aiAgent.list)}
											onClick={() => navigate(`${pagePaths.aiAgent.list}?id=${tpl.id}`)}
											className="w-full flex-1 py-1 px-3 min-h-9 bg-white dark:bg-[#4e456c] text-sm text-brand-600 dark:text-white hover:bg-[var(--brand-500)] hover:text-white rounded-full transition-all duration-500 cursor-pointer outline-none"
										>
											View Agents
										</button>
									</div>
								</div>
							</div>
						))}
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
