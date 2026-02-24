import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
	Pagination,
	Box,
	TextField,
	InputAdornment,
	FormControl,
	InputLabel,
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
} from "@mui/material";
import { Search as SearchIcon } from "lucide-react";
import { Eye } from "lucide-react";

import DeploySuccessModal from "./components/DeploySuccessModal";
import { ShareAgentModal } from "./components/ShareAgentModal";

import { ConfirmationModal } from "@/components";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";
import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentsQuery, useDeleteAiAgentMutation, useLazyGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { useGetTemplatesQuery } from "@/store/api/templateApi";
import AgentAvatar from "@/components/ai/AgentAvatar";
import { useDownloadProfilePilotResultsMutation } from "@/store/api/agentNodeApi";
// import BackButton from "@/components/ui/BackButton";

const AiAgentListPage = () => {
	const navigate = useNavigate();

	const { hasPermission, getResourcePermissions } = usePermissions();
	const [shareModalOpen, setShareModalOpen] = useState(false);
	const [shareAgentId, setShareAgentId] = useState<string | null>(null);

	// All hooks must be called before any early returns
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState(""); // Added: search term state
	const [sortBy, setSortBy] = useState("createdAt");
	const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
	const [templateId, setTemplateId] = useState<string>("");
	const [deletingIds, setDeletingIds] = useState<string[]>([]);
	const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);

	const location = useLocation();
	const showModal = location.state?.showSuccessModal || false;

	const [open, setOpen] = useState(showModal);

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

	const limit = 12;
	const { data: templates } = useGetTemplatesQuery();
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
		sortBy,
		sortOrder,
		templateId: templateId || undefined,
	});
	const agents = paged?.data || [];
	const totalPages = paged?.pagination?.totalPages || 0;

	const [deleteAiAgent] = useDeleteAiAgentMutation();
	const [getAIAgentById] = useLazyGetAiAgentQuery();
	const {
		open: agentLimitModalOpen,
		usage: agentLimitUsage,
		closeModal: closeAgentLimitModal,
		goToUpgrade: goToAgentUpgrade,
		ensureAgentAccess,
	} = useAgentLimitModal();

	// useEffect hook must also be before any early returns
	useEffect(() => {
		function onClickOutside(e: MouseEvent) {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				setOpenMenuId(null);
			}
		}
		// listen for 'click' instead of 'mousedown'
		document.addEventListener("click", onClickOutside);
		return () => document.removeEventListener("click", onClickOutside);
	}, []);

	const handleOpenShare = (id: string) => {
		setShareAgentId(id);
		setShareModalOpen(true);
		setOpenMenuId(null);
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

	const openConfirm = (id: string, name: string) => {
		setToDelete({ id, name });
		setConfirmOpen(true);
		setOpenMenuId(null);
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
			refetch();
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
		try {
			const res = await downloadProfilePilotResults(agentId).unwrap();

			const headers = ["Row", ...(res?.result?.headers?.map((h: { key: string }) => h.key) || [])];

			const rows = res?.result?.results || [];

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

	// if (isLoading) return <div className="p-8">Loading agents…</div>;
	if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;

	const SkeletonCard = () => (
		<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4 animate-pulse">
			<div className="flex flex-col border border-gray-300 dark:border-gray-500 rounded-[10px] p-5.5">
				<div className="flex items-center mb-4">
					<div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-700"></div>
					<div className="ml-4 flex-1 space-y-2">
						<div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
						<div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
					</div>
				</div>
				<div className="h-6 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-full mb-6 min-h-10"></div>
				<div className="h-0.5 w-full bg-gray-300 dark:bg-gray-700 mb-6"></div>
				<div className="flex gap-2">
					<div className="h-10 w-full bg-gray-300 dark:bg-gray-700 rounded-full min-h-11"></div>
					<div className="h-10 w-full bg-gray-300 dark:bg-gray-700 rounded-full min-h-11"></div>
				</div>
			</div>
		</div>
	);

	const agentData = [
		{
			id: 1,
			name: "Inbound Brain",
			profilePic: "",
			colorCode: "#602CFB",
			bgColorCode: "#E9E7FF",
			title: "Inbound Qualification Flow",
			startDate: "5/6/2025",
			updatedDate: "1/2/2026, 10:07:03 PM",
			status: "Active",
		},
		{
			id: 2,
			name: "Sales Ops",
			profilePic: "",
			colorCode: "#DC6803",
			bgColorCode: "#FFFAEB",
			title: "Sales Intelligence Flow",
			startDate: "6/10/2025",
			updatedDate: "1/10/2026, 08:15:45 AM",
			status: "Not Active",
		},
		{
			id: 3,
			name: "Support Maestro",
			profilePic: "",
			colorCode: "#ff0000",
			bgColorCode: "#FFFAEB",
			title: "Advance Support Flow",
			startDate: "6/10/2025",
			updatedDate: "1/10/2026, 08:15:45 AM",
			status: "Not Active",
		},
	];

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="agent-create-header-v2 !m-0">
					<h2>My Agents</h2>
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
				<div className="flex flex-wrap -mx-2 -mt-2 mb-4">
					<div className="w-full md:w-full lg:w-[30%] p-2">
						<TextField
							variant="outlined"
							placeholder="Search agents"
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
							<InputLabel>Frameworks</InputLabel>
							<Select
								value={templateId}
								label="Frameworks"
								onChange={(e) => {
									setTemplateId(e.target.value as string);
									setPage(1);
								}}
							>
								<MenuItem value="">All Frameworks</MenuItem>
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
							<InputLabel>Sort By</InputLabel>
							<Select
								value={sortBy}
								label="Sort By"
								onChange={(e) => {
									setSortBy(e.target.value as string);
									setPage(1);
								}}
							>
								<MenuItem value="createdAt">Created Date</MenuItem>
								<MenuItem value="name">Name</MenuItem>
								<MenuItem value="updatedAt">Updated Date</MenuItem>
							</Select>
						</FormControl>
					</div>
					<div className="w-1/2 sm:w-1/3 lg:w-[23.333333%] p-2">
						<FormControl size="small" className="w-full">
							<InputLabel>Order</InputLabel>
							<Select
								value={sortOrder}
								label="Order"
								onChange={(e) => {
									setSortOrder(e.target.value as "ASC" | "DESC");
									setPage(1);
								}}
							>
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

				<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
					<TableContainer>
						<Table className="default v3 round-head">
							<TableHead>
								<TableRow>
									<TableCell>Name</TableCell>
									<TableCell>Framework</TableCell>
									<TableCell>Created</TableCell>
									<TableCell>Last Run</TableCell>
									<TableCell>Current Status</TableCell>
									<TableCell align="center" className="w-40">
										Actions
									</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{agentData.map((row) => (
									<TableRow key={row.id}>
										<TableCell className="!align-middle">
											<div className="flex items-center">
												<AgentAvatar
													name={row.name}
													profilePic={row.profilePic}
													colorCode={row.bgColorCode}
													size={40}
													className={`min-w-10 border-1 border-[#E9EAEB] dark:border-gray-600 !text-[${row.colorCode}]`}
													aria-label={row.name}
												/>
												<span className="text-gray-900 dark:text-white text-xm font-medium break-all pl-3">
													{row.name}
												</span>
											</div>
										</TableCell>

										{/* Flow Title */}
										<TableCell className="!align-middle">{row.title}</TableCell>

										{/* Start Date */}
										<TableCell className="!align-middle">{row.startDate}</TableCell>

										{/* Updated Date */}
										<TableCell className="!align-middle text-nowrap">{row.updatedDate}</TableCell>

										{/* Status Chip */}
										<TableCell className="!align-middle">
											<Chip
												label={row.status}
												size="small"
												className={`${
													row.status === "Active"
														? "light-green"
														: row.status === "Not Active"
															? "light-red"
															: ""
												} px-2 py-1 rounded-full text-xs font-semibold`}
											/>
										</TableCell>

										{/* Actions */}
										<TableCell className="!align-middle">
											<div className="flex items-center gap-1">
												<Tooltip title="Configure">
													<button className="icon-btn-2">
														<img src="/images/icons/edit-icon-4.svg" alt="Configure" />
													</button>
												</Tooltip>
												<Tooltip title="Configure">
													<button className="icon-btn-2">
														<img src="/images/icons/eye.svg" alt="Activity" />
													</button>
												</Tooltip>
												<Tooltip title="Share">
													<button className="icon-btn-2">
														<img src="/images/icons/share.svg" alt="Share" />
													</button>
												</Tooltip>
												<Tooltip title="Delete">
													<button className="icon-btn-2">
														<img src="/images/icons/delete-icon-4.svg" alt="Delete" />
													</button>
												</Tooltip>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>
					Pagination here
					{/* <Pagination
						count={Math.ceil(total / rowsPerPage)}
						page={page}
						onChange={handlePageChange}
						variant="outlined"
						shape="rounded"
						className="pagination-v2"
						renderItem={(item) => (
							<PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
						)}
					/> */}
				</div>

				<div className="flex flex-wrap -m-2 lg:-m-4 !mt-6">
					{isLoading || isFetching
						? Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
						: agents.map((aa) => (
								<div key={aa.id} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
									<div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5 h-full">
										<div className="flex gap-2 flex-row items-center">
											<div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
												{/* <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
												<img
													src={aa.profilePic || "/images/dummy/user-2.png"}
													alt=""
													className="w-full h-full object-cover object-top object-center"
												/>
											</div> */}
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
																	{/* <img
																		src="/images/icons/preview-icon.svg"
																		alt=""
																		className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
																	/> */}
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
																// (aa?.template?.slug === "template-1-chatbot" ||
																// aa?.template?.slug === "template-1-chatbot-v2") &&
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
				</div>
				<Box display="flex" justifyContent="center" mt={4}>
					<Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" />
				</Box>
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
