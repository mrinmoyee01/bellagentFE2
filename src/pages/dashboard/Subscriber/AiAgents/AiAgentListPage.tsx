import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
	Pagination,
	TextField,
	InputAdornment,
	FormControl,
	// InputLabel,
	Select,
	MenuItem,
	Tooltip,
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Chip,
	PaginationItem,
	CircularProgress,
	TableSortLabel,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Search as SearchIcon } from "lucide-react";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";

import DeploySuccessModal from "./components/DeploySuccessModal";
import { ShareAgentModal } from "./components/ShareAgentModal";

import { ConfirmationModal } from "@/components";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";
import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentsQuery, useDeleteAiAgentMutation, useLazyGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { usePermissions } from "@/hooks/usePermissions";
import { useGetTemplatesQuery } from "@/store/api/templateApi";
import AgentAvatar from "@/components/ai/AgentAvatar";
import { useDownloadProfilePilotResultsMutation } from "@/store/api/agentNodeApi";
import { useDispatch } from "react-redux";
import { setAgentUsage } from "@/store/slices/authSlice";
import SectionLazyLoader from "@/components/SectionLazyLoader";
// import BackButton from "@/components/ui/BackButton";

const AiAgentListPage = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();

	const { getResourcePermissions } = usePermissions();
	const [shareModalOpen, setShareModalOpen] = useState(false);
	const [shareAgentId, setShareAgentId] = useState<string | null>(null);

	// All hooks must be called before any early returns
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState(""); // Added: search term state
	const [sortBy, setSortBy] = useState<string>("");
	const [sortOrder, setSortOrder] = useState<"" | "ASC" | "DESC">("");
	const [templateId, setTemplateId] = useState<string>("");
	const [deletingIds, setDeletingIds] = useState<string[]>([]);

	// const menuRef = useRef<HTMLDivElement>(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);

	const location = useLocation();
	const showModal = location.state?.showSuccessModal || false;
	const dropdownSortFields = ["createdAt", "name", "updatedAt"];

	const [open, setOpen] = useState(showModal);
	const [downloadingIds, setDownloadingIds] = useState<string[]>([]);

	const [downloadProfilePilotResults] = useDownloadProfilePilotResultsMutation();

	// 🔥 Show once & remove state
	useEffect(() => {
		if (showModal) {
			setOpen(true);

			// remove state from URL to prevent modal repeating
			navigate(location.pathname, { replace: true });
		}
	}, [showModal, navigate, location.pathname]);

	const [searchParams] = useSearchParams();
	useEffect(() => {
		const id = searchParams.get("id");
		setTemplateId(id ?? "");
	}, [searchParams]);

	const limit = 10;
	const { data: templates } = useGetTemplatesQuery();
	// const frontendSortableFields = ["name", "createdAt"];
	const {
		data: paged,
		isLoading,
		isError,
		isFetching,
		refetch,
	} = useGetAiAgentsQuery({
		page,
		limit,
		search,
		// sortBy: frontendSortableFields.includes(sortBy) ? sortBy : undefined,
		// sortOrder: frontendSortableFields.includes(sortBy) && sortOrder ? sortOrder : undefined,
		templateId: templateId || undefined,
		// sortBy: frontendSortableFields.includes(sortBy) ? undefined : sortBy,
		// sortOrder: frontendSortableFields.includes(sortBy) ? undefined : sortOrder,
	});
	const agents = useMemo(() => {
		return paged?.data ?? [];
	}, [paged]);
	const totalPages = paged?.pagination?.totalPages || 0;

	useEffect(() => {
		if (paged?.pagination?.total != null) {
			dispatch(setAgentUsage(paged.pagination.total));
		}
	}, [paged, dispatch]);
	const sortedAgents = useMemo(() => {
		const frontendSortableFields = [
			"name",
			"template",
			"createdAt",
			"updatedAt", // Last Run
			"isPublished",
		];

		if (!frontendSortableFields.includes(sortBy)) {
			return agents; // backend sorted
		}

		const sorted = [...agents];

		sorted.sort((a, b) => {
			let aValue: any;
			let bValue: any;

			switch (sortBy) {
				case "name":
					aValue = a.name?.toLowerCase() ?? "";
					bValue = b.name?.toLowerCase() ?? "";
					break;

				case "template":
					aValue = a.template?.name?.toLowerCase() ?? "";
					bValue = b.template?.name?.toLowerCase() ?? "";
					break;

				case "createdAt":
					aValue = new Date(a.createdAt ?? 0).getTime();
					bValue = new Date(b.createdAt ?? 0).getTime();
					break;
				case "updatedAt": // Last Run
					aValue = new Date(a.updatedAt ?? 0).getTime();
					bValue = new Date(b.updatedAt ?? 0).getTime();
					break;

				case "isPublished": // Current Status
					aValue = a.isPublished ? 1 : 0;
					bValue = b.isPublished ? 1 : 0;
					break;

				default:
					return 0;
			}

			if (aValue < bValue) return sortOrder === "ASC" ? -1 : 1;
			if (aValue > bValue) return sortOrder === "ASC" ? 1 : -1;
			return 0;
		});

		return sorted;
	}, [agents, sortBy, sortOrder]);

	const [deleteAiAgent] = useDeleteAiAgentMutation();
	const [getAIAgentById] = useLazyGetAiAgentQuery();
	const {
		open: agentLimitModalOpen,
		usage: agentLimitUsage,
		closeModal: closeAgentLimitModal,
		goToUpgrade: goToAgentUpgrade,
		ensureAgentAccess,
	} = useAgentLimitModal({ autoTrigger: false });

	const handleOpenShare = (id: string) => {
		setShareAgentId(id);
		setShareModalOpen(true);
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

	const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
		setPage(value);
	};

	const openConfirm = (id: string, name: string) => {
		setToDelete({ id, name });
		setConfirmOpen(true);
	};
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

			// Pagination does not navigate to previous page after deleting all records on current page
			const remainingItems = agents.length - 1;

			if (remainingItems === 0 && page > 1) {
				setPage((prev) => prev - 1);
			} else {
				refetch();
			}
		} catch (err) {
			console.error("Delete failed", err);
		} finally {
			setDeletingIds((ids) => ids.filter((id) => id !== toDelete.id));
		}
	};

	const handleAddAgent = () => {
		ensureAgentAccess(() => navigate(pagePaths.aiAgent.add));
	};

	const handlePreview = (id: string) => {
		navigate(pagePaths.aiAgent.showRunsCard3(id));
	};

	const jsonToCsvDynamic = (headers: string[], rows: any[]) => {
		const csvRows: string[] = [];

		// Header row
		csvRows.push(headers.join(","));

		rows.forEach((row) => {
			const csvRow = headers.map((header) => {
				// row_id special case
				if (header === "Row") {
					return row.row_id ?? "";
				}

				const key = header.toLowerCase();

				// Direct fields (status, score, summary)
				if (row[key] !== undefined) {
					return row[key] ?? "";
				}

				// in profile_data
				if (row.profile_data) {
					// Exact match
					if (row.profile_data[header] !== undefined) {
						return row.profile_data[header] ?? "";
					}

					// Case-insensitive match
					const profileKey = Object.keys(row.profile_data).find((k) => k.toLowerCase() === key);

					if (profileKey) {
						return row.profile_data[profileKey] ?? "";
					}
				}

				return "";
			});

			csvRows.push(csvRow.join(","));
		});

		return csvRows.join("\n");
	};

	const handleDownload = async (agentId: string) => {
		// HARD GUARD (prevents duplicate calls)
		if (downloadingIds.includes(agentId)) return;
		try {
			setDownloadingIds((prev) => [...prev, agentId]);

			const res = await downloadProfilePilotResults(agentId).unwrap();

			const apiHeaders = res?.result?.headers || [];

			// Final CSV headers (add top-level fields manually)
			const headers = [
				"Row",
				"score",
				"status",
				"summary",
				"ideal_customer_status",
				...apiHeaders.map((h: { key: string }) => h.key),
			];

			const rows = (res?.result?.merged_results || []).map((item: any, index: number) => {
				const profile = item.profile_data || {};

				return {
					Row: index + 1,
					score: item.score ?? "",
					status: item.status ?? "",
					summary: item.summary ?? "",
					ideal_customer_status: item.ideal_customer_status ?? "",
					...profile,
				};
			});

			const csvString = jsonToCsvDynamic(headers, rows);

			const blob = new Blob([csvString], {
				type: "text/csv;charset=utf-8;",
			});

			const url = window.URL.createObjectURL(blob);

			const link = document.createElement("a");
			link.href = url;
			link.download = `score-results-${agentId}.csv`;

			document.body.appendChild(link);
			link.click();

			link.remove();
			window.URL.revokeObjectURL(url);
		} catch (err) {
			console.error("Download failed:", err);
		} finally {
			setDownloadingIds((prev) => prev.filter((id) => id !== agentId));
		}
	};

	const handleEdit = async (id: string) => {
		await ensureAgentAccess(async () => {
			const res = await getAIAgentById(id).unwrap();
			if (res && res?.template?.id) {
				navigate(pagePaths.aiAgent.editAiAgent(id, res?.template?.id));
			}
		});
	};

	const formatDate = (dateString?: string, withTime = false) => {
		if (!dateString) return "-";

		const date = new Date(dateString);

		if (withTime) {
			return date.toLocaleString("en-US", {
				month: "numeric",
				day: "numeric",
				year: "numeric",
				hour: "numeric",
				minute: "2-digit",
				second: "2-digit",
				hour12: true,
			});
		}

		return date.toLocaleDateString("en-US", {
			month: "numeric",
			day: "numeric",
			year: "numeric",
		});
	};

	const handleSort = (field: string) => {
		if (sortBy === field) {
			setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
		} else {
			setSortBy(field);
			setSortOrder("ASC");
		}
		// setPage(1);
	};

	// if (isLoading) return <div className="p-8">Loading agents…</div>;
	if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;
	if (isLoading) {
		return <SectionLazyLoader />;
	}

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="agent-create-header-v2 !m-0">
					<h2>My AI Agents</h2>
				</div>
				{aiAgentsPermissions.canManage && (
					<div className="ml-auto" onClick={handleAddAgent}>
						<button type="button" className="site-btn md2">
							<img src="/images/icons/plus-icon.svg" alt="Plus" className="filter brightness-0 invert" />{" "}
							New Agent
						</button>
					</div>
				)}
			</div>

			<div className="mt-7">
				<div className="flex flex-wrap -mx-2 -mt-2 mb-3">
					<div className="w-full md:w-full lg:w-[30%] p-2">
						<TextField
							variant="outlined"
							placeholder="Search"
							value={search}
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(1);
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
					<div className="w-full sm:w-1/3 lg:w-[23.333333%] p-2">
						<FormControl size="small" className="w-full">
							{/* <InputLabel>Framework</InputLabel> */}
							<Select
								value={templateId}
								displayEmpty
								label=""
								onChange={(e) => {
									setTemplateId(e.target.value as string);
									setPage(1);
								}}
							>
								<MenuItem value="">Framework</MenuItem>
								{(templates || []).map((t: any) => (
									<MenuItem key={t.id} value={t.id}>
										{t.name}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</div>
					<div className="w-1/2 sm:w-1/3 lg:w-[23.333333%] p-2">
						<FormControl size="small" className="w-full">
							{/* <InputLabel>Sort By</InputLabel> */}
							<Select
								value={dropdownSortFields.includes(sortBy) ? sortBy : ""}
								displayEmpty
								label=""
								onChange={(e) => {
									setSortBy(e.target.value as string);
									setPage(1);
								}}
							>
								<MenuItem value="">Sort By</MenuItem>
								<MenuItem value="createdAt">Created Date</MenuItem>
								<MenuItem value="name">Name</MenuItem>
								<MenuItem value="updatedAt">Updated Date</MenuItem>
							</Select>
						</FormControl>
					</div>
					<div className="w-1/2 sm:w-1/3 lg:w-[23.333333%] p-2">
						<FormControl size="small" className="w-full">
							{/* <InputLabel>Order</InputLabel> */}
							<Select
								value={sortOrder}
								displayEmpty
								label=""
								onChange={(e) => {
									setSortOrder(e.target.value as "ASC" | "DESC");
									setPage(1);
								}}
							>
								<MenuItem value="">Order</MenuItem>
								<MenuItem value="ASC">Ascending</MenuItem>
								<MenuItem value="DESC">Descending</MenuItem>
							</Select>
						</FormControl>
					</div>
				</div>
				{/* Empty state when no agents after search/filter */}
				{!isLoading && !isFetching && agents.length === 0 && (
					<div className="w-full py-12 flex flex-col items-center justify-center text-center">
						{/* simple visual hint */}
						<div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
							{/* Using existing SearchIcon import */}
							<SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" />
						</div>
						<p className="text-gray-700 dark:text-gray-300 font-medium">No data found</p>
						{search.trim() && (
							<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try changing your search.</p>
						)}
					</div>
				)}

				{sortedAgents.length > 0 && (
					<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
						<TableContainer>
							<Table className="default v3 round-head">
								<TableHead>
									<TableRow>
										<TableCell
											sortDirection={
												sortBy === "name" ? (sortOrder.toLowerCase() as "asc" | "desc") : false
											}
											className="min-w-40"
										>
											<TableSortLabel
												active={sortBy === "name"}
												direction={
													sortBy === "name"
														? (sortOrder.toLowerCase() as "asc" | "desc")
														: "asc"
												}
												onClick={() => handleSort("name")}
												IconComponent={UnfoldMoreIcon}
												sx={{
													"& .MuiTableSortLabel-icon": {
														opacity: 1,
													},
													"&.Mui-active .MuiTableSortLabel-icon": {
														color: "#111827",
													},
												}}
											>
												Name
											</TableSortLabel>
										</TableCell>
										<TableCell
											sortDirection={
												sortBy === "template"
													? (sortOrder.toLowerCase() as "asc" | "desc")
													: false
											}
											className="min-w-50"
										>
											<TableSortLabel
												active={sortBy === "template"}
												direction={
													sortBy === "template"
														? (sortOrder.toLowerCase() as "asc" | "desc")
														: "asc"
												}
												onClick={() => handleSort("template")}
												IconComponent={UnfoldMoreIcon}
												sx={{
													"& .MuiTableSortLabel-icon": { opacity: 1 },
													"&.Mui-active .MuiTableSortLabel-icon": { color: "#111827" },
												}}
											>
												Framework
											</TableSortLabel>
										</TableCell>
										<TableCell
											sortDirection={
												sortBy === "createdAt"
													? (sortOrder.toLowerCase() as "asc" | "desc")
													: false
											}
										>
											<TableSortLabel
												active={sortBy === "createdAt"}
												direction={
													sortBy === "createdAt"
														? (sortOrder.toLowerCase() as "asc" | "desc")
														: "asc"
												}
												onClick={() => handleSort("createdAt")}
												IconComponent={UnfoldMoreIcon}
												sx={{
													"& .MuiTableSortLabel-icon": { opacity: 1 },
													"&.Mui-active .MuiTableSortLabel-icon": { color: "#111827" },
												}}
											>
												Created
											</TableSortLabel>
										</TableCell>
										<TableCell
											sortDirection={
												sortBy === "updatedAt"
													? (sortOrder.toLowerCase() as "asc" | "desc")
													: false
											}
										>
											<TableSortLabel
												active={sortBy === "updatedAt"}
												direction={
													sortBy === "updatedAt"
														? (sortOrder.toLowerCase() as "asc" | "desc")
														: "asc"
												}
												onClick={() => handleSort("updatedAt")}
												IconComponent={UnfoldMoreIcon}
												sx={{
													"& .MuiTableSortLabel-icon": { opacity: 1 },
													"&.Mui-active .MuiTableSortLabel-icon": { color: "#111827" },
												}}
											>
												Last Run
											</TableSortLabel>
										</TableCell>
										<TableCell
											sortDirection={
												sortBy === "isPublished"
													? (sortOrder.toLowerCase() as "asc" | "desc")
													: false
											}
										>
											<TableSortLabel
												active={sortBy === "isPublished"}
												direction={
													sortBy === "isPublished"
														? (sortOrder.toLowerCase() as "asc" | "desc")
														: "asc"
												}
												onClick={() => handleSort("isPublished")}
												IconComponent={UnfoldMoreIcon}
												sx={{
													"& .MuiTableSortLabel-icon": { opacity: 1 },
													"&.Mui-active .MuiTableSortLabel-icon": { color: "#111827" },
												}}
											>
												Current Status
											</TableSortLabel>
										</TableCell>
										<TableCell className="w-40">Actions</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{isLoading || isFetching ? (
										<TableRow>
											<TableCell colSpan={6} align="center" style={{ height: "120px" }}>
												<CircularProgress size={32} />
											</TableCell>
										</TableRow>
									) : (
										sortedAgents.map((aa) => (
											<TableRow key={aa.id}>
												<TableCell className="!align-middle">
													<div className="flex items-center">
														<AgentAvatar
															name={aa.name}
															profilePic={aa.profilePic}
															colorCode={aa.colorCode}
															size={40}
															className={`min-w-10 border-1 border-[#E9EAEB] dark:border-gray-600 !text-[${aa.colorCode}]`}
															aria-label={aa.name ? `${aa.name} avatar` : "Agent avatar"}
														/>

														<span className="text-gray-900 dark:text-white text-xm font-medium whitespace-nowrap pl-3">
															{aa.name}
														</span>
													</div>
												</TableCell>

												{/* Flow Title */}
												<TableCell className="!align-middle">{aa?.template?.name} </TableCell>

												{/* Start Date */}
												<TableCell className="!align-middle">
													{formatDate(aa.createdAt)}
												</TableCell>

												{/* Updated Date */}
												<TableCell className="!align-middle text-nowrap">
													{formatDate(aa.updatedAt, true)}
												</TableCell>

												{/* Status Chip */}
												<TableCell className="!align-middle">
													<Chip
														label={aa.isPublished ? "Active" : "Not Active"}
														size="small"
														className={`${
															aa.isPublished ? "light-green" : "light-red"
														} px-2 py-1 rounded-full text-xs font-semibold`}
													/>
												</TableCell>

												{/* Actions */}
												<TableCell className="!align-middle">
													<div className="flex items-center gap-1">
														{aiAgentsPermissions.canManage && (
															<Tooltip title="Configure">
																<button
																	className="icon-btn-2"
																	onClick={() => handleEdit(aa.id)}
																>
																	<img
																		src="/images/icons/edit-icon-4.svg"
																		alt="Configure"
																	/>
																</button>
															</Tooltip>
														)}
														<Tooltip title="Activity">
															<button
																className="icon-btn-2"
																onClick={() => handlePreview(aa.id)}
															>
																<img src="/images/icons/eye.svg" alt="Activity" />
															</button>
														</Tooltip>
														{aa?.template?.slug === "template-3" && (
															<Tooltip title="Download">
																<button
																	className="icon-btn-2"
																	onClick={() => handleDownload(aa.id)}
																	disabled={downloadingIds.includes(aa.id)}
																>
																	{downloadingIds.includes(aa.id) ? (
																		<CircularProgress size={18} />
																	) : (
																		<img
																			src="/images/icons/download-icon.svg"
																			alt="Download"
																		/>
																	)}
																</button>
															</Tooltip>
														)}
														{aa.isPublished && (
															<Tooltip title="Share">
																<button
																	className="icon-btn-2"
																	onClick={() => handleOpenShare(aa.id)}
																>
																	<img src="/images/icons/share.svg" alt="Share" />
																</button>
															</Tooltip>
														)}
														{aiAgentsPermissions.canManage && (
															<Tooltip title="Delete">
																<button
																	className="icon-btn-2"
																	onClick={() => openConfirm(aa.id, aa.name)}
																	disabled={deletingIds.includes(aa.id)}
																>
																	<img
																		src="/images/icons/delete-icon-4.svg"
																		alt="Delete"
																	/>
																</button>
															</Tooltip>
														)}
													</div>
												</TableCell>
											</TableRow>
										))
									)}
								</TableBody>
							</Table>
						</TableContainer>
						{/* {isFetching && (
							<div className="absolute inset-0 bg-white/60 dark:bg-black/40 flex items-center justify-center z-10">
								<CircularProgress size={32} />
							</div>
						)} */}
						{/* Pagination here */}
						<Pagination
							count={totalPages}
							page={page}
							onChange={handlePageChange}
							variant="outlined"
							shape="rounded"
							className="pagination-v2"
							renderItem={(item) => (
								<PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
							)}
						/>
					</div>
				)}

				{/* <div className="flex flex-wrap -m-2 lg:-m-4 !mt-6">
					{isLoading || isFetching
						? Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
						: agents.map((aa) => (
								<div key={aa.id} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
									<div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5 h-full">
										<div className="flex gap-2 flex-row items-center">
											<div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
												
												<AgentAvatar
													name={aa.name}
													profilePic={aa.profilePic}
													colorCode={aa.colorCode}
													size={40}
													className="min-w-10 !text-md"
													aria-label={aa.name ? `${aa.name} avatar` : "Agent avatar"}
												/>
											</div>
											<div className="flex w-full flex-nowrap items-start relative min-h-10">
												<div className="inline-flex flex-col pr-2 gap-1 self-center">
													<span className="text-gray-900 dark:text-white text-md xl:text-lg font-semibold break-all">
														{aa.name}{" "}
													</span>
													<span className="text-gray-600 dark:text-gray-300 text-sm">
														{aa.crmMailId}{" "}
													</span>
												</div>
												<span
													ref={aa.id === openMenuId ? menuRef : null}
													onClick={() => setOpenMenuId(openMenuId === aa.id ? null : aa.id)}
													className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700"
												>
													<img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
												</span>
												{openMenuId === aa.id && (
													<div className="min-w-21 bg-white dark:bg-gray-800 rounded-[10px] shadow-lg absolute top-0 right-0">
														<div className="">
															{aiAgentsPermissions.canManage && (
																<Tooltip
																	title="Reconfigure the agent and redeploy if needed"
																	arrow
																	placement="left"
																>
																	<button
																		onClick={() => handleEdit(aa.id)}
																		className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																	>
																		<img
																			src="/images/icons/edit-icon.svg"
																			alt=""
																			className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																		/>
																		<span>Edit</span>
																	</button>
																</Tooltip>
															)}
															<Tooltip
																title="View logs of the deployed agent"
																arrow
																placement="left"
															>
																<button
																	type="button"
																	onClick={() => handlePreview(aa.id)}
																	className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																>
																	
																	<Eye className="w-4 h-4 mr-1.5 -mt-0.5" />
																	<span>Preview</span>
																</button>
															</Tooltip>
															{aa?.template?.slug === "template-3" && (
																<Tooltip title="Download" arrow placement="left">
																	<button
																		type="button"
																		onClick={() => handleDownload(aa.id)}
																		className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																	>
																		<img
																			src="/images/icons/download-icon.svg"
																			alt=""
																			className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																		/>
																		<span>Download</span>
																	</button>
																</Tooltip>
															)}
															{
																
																aa.isPublished && (
																	<Tooltip
																		title="View sharable link"
																		arrow
																		placement="left"
																	>
																		<button
																			type="button"
																			onClick={() => handleOpenShare(aa.id)}
																			className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																		>
																			<img
																				src="/images/icons/preview-icon.svg"
																				alt=""
																				className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																			/>
																			<span>Share</span>
																		</button>
																	</Tooltip>
																)
															}
															{aa?.template?.slug === "template-5" && (
																<button
																	type="button"
																	onClick={() =>
																		navigate(pagePaths.aiAgent.conversations(aa.id))
																	}
																	className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																>
																	<img
																		src="/images/icons/conversation-icon.svg"
																		alt=""
																		className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																	/>
																	<span>Conversation</span>
																</button>
															)}
															{aa?.template?.slug === "leadlens" && (
																<button
																	type="button"
																	onClick={() =>
																		navigate(
																			pagePaths.aiAgent.template1_conversations(
																				aa.id
																			)
																		)
																	}
																	className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																>
																	<img
																		src="/images/icons/conversation-icon.svg"
																		alt=""
																		className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																	/>
																	<span>Conversation</span>
																</button>
															)}
															{aiAgentsPermissions.canManage && (
																<button
																	onClick={() => openConfirm(aa.id, aa.name)}
																	disabled={deletingIds.includes(aa.id)}
																	className="flex w-full items-center text-xs text-[#ff6060] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
																>
																	<img
																		src="/images/icons/delete-icon-light.svg"
																		alt=""
																		className="w-3.5 mr-1.5"
																	/>
																	<span>
																		{deletingIds.includes(aa.id)
																			? "Deleting…"
																			: "Delete"}{" "}
																	</span>
																</button>
															)}
														</div>
													</div>
												)}
											</div>
										</div>
										<div className="flex flex-wrap items-start gap-2 mt-4">
											<span className="text-gray-600 dark:text-white text-sm bg-gray-100 dark:bg-gray-700/80 rounded-[20px] px-3 py-2.5">
												{" "}
												{aa?.template?.name}{" "}
											</span>
										</div>
										<div className="mt-auto">
											<div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
										</div>
										<div className="flex flex-wrap items-center gap-2">
											{hasPermission(PERMISSION_SLUGS.AI_AGENTS.MANAGE) && (
												<Tooltip title="Reconfigure the agent and redeploy if needed" arrow>
													<button
														onClick={() => handleEdit(aa.id)}
														type="button"
														className="w-full flex-1 py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none"
													>
														Edit
													</button>
												</Tooltip>
											)}
											<Tooltip title="View logs of the deployed agent" arrow>
												<button
													onClick={() => handlePreview(aa.id)}
													type="button"
													className="w-full flex-1 py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none whitespace-nowrap"
												>
													View Logs
												</button>
											</Tooltip>
										</div>
									</div>
								</div>
							))}
				</div> */}
				{/* <Box display="flex" justifyContent="center" mt={4}>
					<Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" />
				</Box> */}
			</div>

			<AgentLimitModal
				open={agentLimitModalOpen}
				used={agentLimitUsage.used}
				limit={agentLimitUsage.limit}
				onClose={closeAgentLimitModal}
				onUpgrade={goToAgentUpgrade}
			/>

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

			<DeploySuccessModal open={open} onClose={() => setOpen(false)} onSubmit={() => setOpen(false)} />
			<ShareAgentModal open={shareModalOpen} onClose={() => setShareModalOpen(false)} agentId={shareAgentId} />
		</>
	);
};

export default AiAgentListPage;
