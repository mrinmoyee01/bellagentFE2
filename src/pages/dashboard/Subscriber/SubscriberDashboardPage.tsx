import * as React from "react";
import {
	Menu,
	MenuItem,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TablePagination,
	TableHead,
	TableRow,
	FormControl,
	InputLabel,
	Select,
	Chip,
} from "@mui/material";
import { UserCircle, RefreshCw, Link, ArrowUp, ArrowDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";

import AgentTotalsBar from "./components/AgentTotalsBar";

import {
	useGetAgentPublishCountsQuery,
	useGetWeeklyFlowRunCompareQuery,
	useGetAiAgentsQuery,
	useGetAgentFlowRunTotalsQuery,
} from "@/store/api/aiAgentApi";
import { useGetPlansCatalogQuery } from "@/store/api/subscriptionApi";
import SearchInput from "@/components/ui/SearchInput";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";
import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { pagePaths } from "@/configs/pagePaths";
import type { RootState } from "@/store/store";
import { useGetTemplateMetricsQuery } from "@/store/api/templateApi";

const SubscriberDashboardPage = () => {
	const navigate = useNavigate();
	const user = useSelector((state: RootState) => state.auth.user);
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);

	const [menuAnchor, setMenuAnchor] = React.useState<HTMLElement | null>(null);
	const [selectedAgentId, setSelectedAgentId] = React.useState<string | null>(null);

	const [period, setPeriod] = React.useState<"hour" | "day" | "week">("hour");
	const { data, isFetching, isError, refetch } = useGetAgentFlowRunTotalsQuery({ period });

	const { data: publishCounts, isLoading: loadingPublish } = useGetAgentPublishCountsQuery();
	// const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyFlowRunCompareQuery();

	// from permissions array have 'view-ai-agents' checking
	const hasViewAiAgentsPermission = user?.roleWithPermission?.permissions?.some(
		(perm: { slug: string }) => perm.slug === "view-ai-agents"
	);
	// from permissions array have 'manage-ai-agents' checking
	const hasManageAiAgentsPermission = user?.roleWithPermission?.permissions?.some(
		(perm: { slug: string }) => perm.slug === "manage-ai-agents"
	);

	// now condition add for API skip
	const shouldFetch = !!hasViewAiAgentsPermission;

	const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyFlowRunCompareQuery(undefined, {
		skip: !shouldFetch,
	});

	// Subscription data
	const { data: plansCatalog } = useGetPlansCatalogQuery();

	// Defaults similar to AiAgentRunsCards3: start = first day of last month, end = today
	const defaultStart = React.useMemo(() => dayjs().subtract(1, "month").startOf("month"), []);
	const defaultEnd = React.useMemo(() => dayjs(), []);

	// ---- Filters state (search + date + sort) ----
	const [filters, setFilters] = React.useState<{
		search: string;
		startDate: string; // YYYY-MM-DD
		endDate: string; // YYYY-MM-DD
		sortBy: string;
		sortOrder: "ASC" | "DESC";
	}>(() => ({
		search: "",
		startDate: defaultStart.format("YYYY-MM-DD"),
		endDate: defaultEnd.format("YYYY-MM-DD"),
		sortBy: "createdAt",
		sortOrder: "DESC",
	}));

	// Local Dayjs state for MUI DatePickers
	const [start, setStart] = React.useState<Dayjs | null>(defaultStart);
	const [end, setEnd] = React.useState<Dayjs | null>(defaultEnd);
	const [page, setPage] = React.useState(0);
	const [rowsPerPage, setRowsPerPage] = React.useState(10);

	// Combined sort option mapping
	type SortOption = "name-asc" | "name-desc" | "newest" | "oldest";
	const currentSortOption: SortOption = React.useMemo(() => {
		if (filters.sortBy === "name" && filters.sortOrder === "ASC") return "name-asc";
		if (filters.sortBy === "name" && filters.sortOrder === "DESC") return "name-desc";
		if (filters.sortBy === "createdAt" && filters.sortOrder === "ASC") return "oldest";
		return "newest";
	}, [filters.sortBy, filters.sortOrder]);

	// Fetch agents with filters (triggers on any field update)
	const { data: agentsPaged, isLoading: loadingAgents } = useGetAiAgentsQuery(
		{
			page: page + 1,
			limit: rowsPerPage,
			search: filters.search || undefined,
			sortBy: filters.sortBy,
			sortOrder: filters.sortOrder,
			startDate: filters.startDate || undefined,
			endDate: filters.endDate || undefined,
		},
		{
			skip: !shouldFetch, // 👈 this is used with view agents permission
		}
	);
	const agents = agentsPaged?.data ?? [];
	const agentsPagination = agentsPaged?.pagination ?? 0;

	const {
		open: agentLimitModalOpen,
		usage: agentLimitUsage,
		closeModal: closeAgentLimitModal,
		goToUpgrade: goToAgentUpgrade,
		ensureAgentAccess,
	} = useAgentLimitModal();

	const {
		data: allTemplateMetrics = [],
		isLoading: isMetricsLoading,
		isError: isMetricsError,
	} = useGetTemplateMetricsQuery();

	// Subscription helper functions
	const getCurrentPlan = React.useMemo(() => {
		if (!currentSubscription || !plansCatalog) return null;
		const currentPlanKey = currentSubscription.planKey;
		return plansCatalog.find((plan) => plan.key === currentPlanKey) || null;
	}, [currentSubscription, plansCatalog]);

	const getNextUpgradePlan = React.useMemo(() => {
		if (!getCurrentPlan || !plansCatalog || !currentSubscription) return null;

		const subscriptionStatus = currentSubscription.status;

		// Special case: If subscription status is "trialing", upgrade to the same plan (convert trial to paid)
		if (subscriptionStatus === "trialing") {
			return getCurrentPlan; // Same plan, just converting from trial to paid
		}

		// If subscription status is "active", find next higher plan for upgrade
		if (subscriptionStatus === "active") {
			// Find the next plan with higher sortOrder
			const availablePlans = plansCatalog
				.filter((plan) => plan.isActive && plan.sortOrder > getCurrentPlan.sortOrder)
				.sort((a, b) => a.sortOrder - b.sortOrder);

			return availablePlans[0] || null;
		}

		// For all other statuses (past_due, canceled, etc.), upgrade to current plan
		return getCurrentPlan;
	}, [getCurrentPlan, plansCatalog, currentSubscription]);

	const formatDate = (dateString: string | undefined) => {
		if (!dateString) return "N/A";
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
			case "trialing":
				return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
			case "past_due":
				return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
			case "canceled":
				return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
			default:
				return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
		}
	};

	const getStatusText = (status: string) => {
		switch (status) {
			case "active":
				return "Active";
			case "trialing":
				return "Trial";
			case "past_due":
				return "Past Due";
			case "canceled":
				return "Canceled";
			default:
				return status;
		}
	};

	// derive values
	const activeNow = publishCounts?.active ?? 0; // from /agents/stats/publish-count
	const weeklyTasks = weekly?.thisWeek ?? 0; // from /flow-runs/stats/weekly-compare
	const weeklyPct = weekly && weekly.lastWeek > 0 ? Math.round((weekly.delta / weekly.lastWeek) * 100) : 0;

	const stats = [
		{
			icon: <UserCircle size={20} />,
			label: "Active now",
			value: loadingPublish ? "…" : String(activeNow),
			percentage: "",
		},
		{
			icon: <RefreshCw size={20} />,
			label: "Weekly Tasks Ran",
			value: loadingWeekly ? "…" : String(weeklyTasks),
			percentage: loadingWeekly ? "" : String(weeklyPct),
		},
		{ icon: <Link size={20} />, label: "Integrations Live", value: "7", percentage: "" }, // keep as-is if no API yet
	];

	const handleRowMenuOpen = (event: React.MouseEvent<HTMLElement>, id: string) => {
		const anchor = event.currentTarget as HTMLElement;
		anchor.setAttribute("data-agent-id", id);
		setMenuAnchor(anchor);
		setSelectedAgentId(id); // keep state for convenience/other uses
	};

	const handleMenuClose = () => {
		// remove data attribute when closing to avoid stale references
		if (menuAnchor) {
			try {
				menuAnchor.removeAttribute("data-agent-id");
			} catch (e) {
				console.log(e);
				// ignore if already removed
			}
		}
		setMenuAnchor(null);
		setSelectedAgentId(null);
	};

	const handleAddAgent = () => {
		ensureAgentAccess(() => navigate(pagePaths.aiAgent.add));
	};

	const handleEdit = () => {
		if (!selectedAgentId) return;
		const agentId = selectedAgentId;
		const agent = agents.find((a) => a.id === agentId);
		const templateId = agent?.template?.id ?? "";
		handleMenuClose();
		ensureAgentAccess(() => navigate(pagePaths.aiAgent.editAiAgent(agentId, templateId)));
	};
	const handleViewLogs = () => {
		if (!selectedAgentId) return;
		// navigate to logs page using selectedAgentId
		navigate(pagePaths.aiAgent.showRunsCard3(selectedAgentId));
		handleMenuClose();
	};

	const defaultMetrics = ["Total Interactions", "Leads Synced To CRM"];

	const metricsByTemplate: Record<string, string[]> = {
		"80cff553-d2dc-4c7d-b8bb-d08738c96d56": [
			"Number of Total interactions which the agent had",
			"Number of interactions successfully handled entirely by the agent",
			"Number of interactions escalated to a human",
		],
		"31d7db4c-838a-4241-b3e2-771ce76b84e4": [
			"Number of rows/contacts processed",
			"Number of leads successfully synced to the CRM",
		],
		"7fa9085c-9642-40b8-b696-0df311b3dbed": [
			"Number of Total interactions which the agent had",
			"Number of leads qualified",
			"Number of leads unqualified",
			"Number of leads successfully synced to the CRM",
		],
	};

	return (
		<>
			{/* Page Header - conditionally hide "Welcome to Bellagent" for subscribers with null subscription */}
			{!(user?.roleWithPermission?.slug === "subscriber" && currentSubscription === null) && (
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold text-foreground tracking-tight">
						Welcome, {user?.fullName}!
					</h1>
					{/* <p className="text-sm text-muted-foreground">
						Your no-code AI workspace to build and deploy intelligent agents effortlessly.
					</p> */}
				</div>
			)}

			<div className="flex flex-col items-start bg-brand-100 dark:bg-[var(--brand-800)]/40 rounded-xl p-5 sm:6 md:p-8 gap-5 mt-6 text-gray-900 dark:text-gray-200 text-md leading-[24px]">
				<h2 className="font-bold text-[24px] leading-[30px]">Welcome to Bellagent</h2>
				<p>
					You’re all set. Explore our ready-to-use frameworks to see how Bellagent can automate your workflows
					and help you build your first agent with confidence.
				</p>
				<button onClick={() => navigate(`/dashboard/ai-agents/add`)} className="site-btn">
					Explore Agent Frameworks to Get Started
				</button>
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
						allTemplateMetrics
							.filter((tpl) => tpl.name !== "Qualification Studio (Email)" && tpl.name !== "LeadLens")
							.map((tpl) => (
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

										<div className="mt-4 space-y-3 text-sm">
											{(metricsByTemplate[tpl.id] || defaultMetrics).map((metric) => (
												<div
													key={metric}
													className="flex items-center justify-between border-b border-b-[#B8B8B8] py-2.5"
												>
													<span className="text-sm leading-[18px] text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap overflow-hidden text-ellipsis pr-2">
														{metric}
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

			{/* Dashboard Content Placeholder */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 !hidden">
				<div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
					<h3 className="text-lg font-medium text-foreground">Start Building</h3>
					<p className="text-sm text-muted-foreground mt-2">
						Create your first AI agent using a prebuilt template.
					</p>
				</div>
				<div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
					<h3 className="text-lg font-medium text-foreground">Connected Channels</h3>
					<p className="text-sm text-muted-foreground mt-2">
						Integrate WhatsApp, Gmail, Instagram, and more.
					</p>
				</div>
				<div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
					<h3 className="text-lg font-medium text-foreground">Recent Activity</h3>
					<p className="text-sm text-muted-foreground mt-2">Monitor your recent AI actions and events.</p>
				</div>
			</div>

			<div className="!hidden sm:block mt-4 first:m-0">
				<div className="flex flex-wrap -m-2">
					{stats.map(({ icon, label, value, percentage }) => (
						<div key={label} className="sm:w-1/3 md:w-1/2 lg:w-1/3 p-2 flex flex-col">
							<div className="card-box">
								<span className="icon">{icon}</span>
								<div className="flex flex-col w-full flex-1">
									<span className="sub-nm">{label}</span>
									<h6>
										{value}
										{!!percentage && (
											<span className="perc">
												{/* <img src="/images/icons/arrow-up-right.svg" alt="" /> */}
												{Number(percentage) > 0 ? (
													<ArrowUp size={16} color="#16a34a" strokeWidth={2.5} /> // green
												) : (
													<ArrowDown size={16} color="#ef4444" strokeWidth={2.5} /> // red
												)}
												{/* <span style={{ color: Number(percentage) > 0 ? "green" : "red" }}> */}
												<span>{percentage} % </span>
											</span>
										)}
									</h6>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>

			{shouldFetch && (
				<div className="!hidden wh-box mt-4 first:m-0">
					<div className="table-head mb-2">
						<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">
							Top AI agent
						</h3>
						{/* <div className="table-head-right">
					</div> */}
					</div>
					<div className="table-head-filter flex items-center !mb-0.5">
						{/* <div className="box w-full !max-w-full sm:!max-w-[200px]">
						<div className="relative w-full">
							<input
								type="text"
								className="w-full h-9 px-4 py-2 pl-9 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
								placeholder="Search"
							/>
							<button className="absolute left-0 top-0 w-9 h-full flex items-center justify-center">
								<img src="/images/search-icon-thin.svg"
									alt=""
									className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert"
								/>
							</div>

							{/* Updated: MUI DatePickers + Combined Sort */}
						{/* <LocalizationProvider dateAdapter={AdapterDayjs}>
						<div className="box flex items-center gap-2 flex-nowrap">
							<DatePicker
								label="Start"
								value={start}
								maxDate={end ?? undefined}
								onChange={(val) => {
									// Guard: prevent start > end
									if (val && end && dayjs(val).isAfter(dayjs(end))) {
										toast.warning("Start date cannot be after End date");
										return;
									}
									setStart(val);
									setFilters((f) => ({
										...f,
										startDate: val ? dayjs(val).format("YYYY-MM-DD") : ""
									}));
								}}
								slotProps={{ textField: { size: "small" } }}
							/>
							<DatePicker
								label="End"
								value={end}
								minDate={start ?? undefined}
								onChange={(val) => {
									// Guard: prevent end < start
									if (val && start && dayjs(val).isBefore(dayjs(start))) {
										toast.warning("End date cannot be before Start date");
										return;
									}
									setEnd(val);
									setFilters((f) => ({
										...f,
										endDate: val ? dayjs(val).format("YYYY-MM-DD") : ""
									}));
								}}
								slotProps={{ textField: { size: "small" } }}
							/>
							<FormControl size="small" sx={{ minWidth: 160 }}>
								<InputLabel id="agents-sort-label">Sort</InputLabel>
								<Select
									labelId="agents-sort-label"
									label="Sort"
									value={currentSortOption}
									onChange={(e) => {
										const v = e.target.value as SortOption;
										if (v === "name-asc") setFilters((f) => ({ ...f, sortBy: "name", sortOrder: "ASC" }));
										else if (v === "name-desc") setFilters((f) => ({ ...f, sortBy: "name", sortOrder: "DESC" }));
										else if (v === "oldest") setFilters((f) => ({ ...f, sortBy: "createdAt", sortOrder: "ASC" }));
										else setFilters((f) => ({ ...f, sortBy: "createdAt", sortOrder: "DESC" }));
									}}
								>
									<MenuItem value="name-asc">Name A-Z</MenuItem>
									<MenuItem value="name-desc">Name Z-A</MenuItem>
									<MenuItem value="newest">Newest</MenuItem>
									<MenuItem value="oldest">Oldest</MenuItem>
								</Select>
							</FormControl>
						</div>
					</LocalizationProvider> */}

						{/* Removed duplicate/hidden native date and sort fields */}

						{/* <div className="box">
                                <span className="w-full h-9 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs inline-flex items-center gap-1.5"><span className="truncate">10 Jan - 10 Mar</span> <img src="/images/icons/calender-icon.svg" alt="" className="h-5 w-auto ml-auto dark:filter dark:brightness-0 dark:invert" /></span>
                            </div>

                            <div className="box">
                                <select name="" id="" className="w-full h-9 p-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs">
                                    <option value="">Sort by</option>
                                </select>
                            </div> */}

						{/* <div className="box">
						<button
							onClick={handleAddAgent}
							className="py-1 px-3 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white text-sm font-semibold rounded-[8px] transition cursor-pointer outline-none"
						>
							Add AI Agents
						</button>
					</div> */}

						{/*</button>
						</div>
					</div> */}

						<div className="box flex !flex-row items-center gap-2 flex-nowrap !max-w-full xl:flex-1 !w-full">
							<SearchInput
								placeholder="Search agents…"
								value={filters.search}
								debounceMs={500}
								onChange={(val) => setFilters((f) => ({ ...f, search: val }))}
								className="w-full"
							/>
						</div>

						{/* Updated: MUI DatePickers + Combined Sort */}
						<LocalizationProvider dateAdapter={AdapterDayjs}>
							<div className="box flex !flex-row items-center gap-2 flex-nowrap !max-w-full lg:flex-1 w-1/2">
								<DatePicker
									className="flex-1"
									label="Start"
									value={start}
									onChange={(val) => {
										setStart(val);
										setFilters((f) => ({
											...f,
											startDate: val ? dayjs(val).format("YYYY-MM-DD") : "",
										}));
									}}
									slotProps={{ textField: { size: "small" } }}
								/>
							</div>
							<div className="box flex !flex-row items-center gap-2 flex-nowrap !max-w-full lg:flex-1 w-1/2">
								<DatePicker
									className="flex-1"
									label="End"
									value={end}
									onChange={(val) => {
										setEnd(val);
										setFilters((f) => ({
											...f,
											endDate: val ? dayjs(val).format("YYYY-MM-DD") : "",
										}));
									}}
									slotProps={{ textField: { size: "small" } }}
								/>
							</div>
							<div className="box flex !flex-row items-center gap-2 flex-nowrap !max-w-full flex-1">
								<FormControl className="flex-1" size="small" sx={{ minWidth: 160 }}>
									<InputLabel id="agents-sort-label">Sort</InputLabel>
									<Select
										labelId="agents-sort-label"
										label="Sort"
										value={currentSortOption}
										onChange={(e) => {
											const v = e.target.value as SortOption;
											if (v === "name-asc")
												setFilters((f) => ({ ...f, sortBy: "name", sortOrder: "ASC" }));
											else if (v === "name-desc")
												setFilters((f) => ({ ...f, sortBy: "name", sortOrder: "DESC" }));
											else if (v === "oldest")
												setFilters((f) => ({ ...f, sortBy: "createdAt", sortOrder: "ASC" }));
											else setFilters((f) => ({ ...f, sortBy: "createdAt", sortOrder: "DESC" }));
										}}
									>
										<MenuItem value="name-asc">Name A-Z</MenuItem>
										<MenuItem value="name-desc">Name Z-A</MenuItem>
										<MenuItem value="newest">Newest</MenuItem>
										<MenuItem value="oldest">Oldest</MenuItem>
									</Select>
								</FormControl>
							</div>
						</LocalizationProvider>

						{/* Removed duplicate/hidden native date and sort fields */}

						{/* <div className="box">
						<span className="w-full h-9 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs inline-flex items-center gap-1.5"><span className="truncate">10 Jan - 10 Mar</span> <img src="/images/icons/calender-icon.svg" alt="" className="h-5 w-auto ml-auto dark:filter dark:brightness-0 dark:invert" /></span>
					</div>

					<div className="box">
						<select name="" id="" className="w-full h-9 p-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs">
							<option value="">Sort by</option>
						</select>
					</div> */}

						<div className="box">
							<button
								onClick={handleAddAgent}
								className="w-full py-1 px-3 min-h-10 bg-brand-600 hover:bg-[var(--brand-500)] text-white text-sm font-semibold rounded-[8px] transition cursor-pointer outline-none"
							>
								Add AI Agents
							</button>
						</div>
					</div>

					<TableContainer>
						<Table>
							<TableHead>
								<TableRow>
									{/* header column — Action column shows depend on manage agent permission  */}
									{/* {["Sr No.", "Agent Name", "Template", "Status", "Action"].map((h, idx) => ( */}
									{["Sr No.", "Agent Name", "Template", "Status"]
										.concat(hasManageAiAgentsPermission ? ["Action"] : [])
										.map((h, idx) => (
											<TableCell key={h} align={idx === 5 ? "right" : "left"}>
												{h}
											</TableCell>
										))}
								</TableRow>
							</TableHead>
							<TableBody>
								{loadingAgents ? (
									<TableRow>
										<TableCell colSpan={hasManageAiAgentsPermission ? 5 : 4}>Loading…</TableCell>
									</TableRow>
								) : agents.length === 0 ? (
									<TableRow>
										<TableCell colSpan={hasManageAiAgentsPermission ? 5 : 4}>
											No agents found.
										</TableCell>
									</TableRow>
								) : (
									agents.map((u, i) => (
										<TableRow key={u.id}>
											<TableCell className="!align-middle">{i + 1}</TableCell>
											<TableCell className="!align-middle">
												<span className="block min-w-[200px]">{u.name}</span>
											</TableCell>
											<TableCell className="!align-middle">
												<span className="block min-w-[160px]">{u.template?.name ?? "—"}</span>
											</TableCell>
											<TableCell className="!align-middle">
												{" "}
												{u.isPublished ? "Active" : "Inactive"}
											</TableCell>
											{/* 👇 Action column conditionally render হবে */}
											{hasManageAiAgentsPermission && (
												<TableCell className="!align-middle" align="right">
													<button
														className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
														// onClick={userDropdownClick}
														onClick={(e) => handleRowMenuOpen(e, u.id)}
														type="button"
														aria-haspopup="true"
													>
														<img
															src="/images/icons/edit-dots-dark-icon.svg"
															alt=""
															className="w-5 dark:brightness-1 dark:invert"
														/>
													</button>
													{/* <Menu
                                                anchorEl={anchorEl}
                                                open={open}
                                                onClose={handleClose}
                                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                                transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                                            >
                                                <MenuItem onClick={() => navigate(pagePaths.aiAgent.editAiAgent(u.id))}>Edit</MenuItem>
                                                <MenuItem onClick={() => navigate(pagePaths.aiAgent.showRunsCard3(u.id))}>View Logs</MenuItem>
                                            </Menu> */}
												</TableCell>
											)}
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</TableContainer>

					{/* Pagination Control */}
					<TablePagination
						component="div"
						count={typeof agentsPagination === "object" ? agentsPagination.total : 0} // total records from API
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
						<MenuItem
							onClick={() => {
								handleEdit();
							}}
						>
							Edit
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleViewLogs();
							}}
						>
							View Logs
						</MenuItem>
					</Menu>
				</div>
			)}

			<div className="!hidden flex-wrap -m-2 pt-4">
				{shouldFetch && (
					<div className="w-full lg:w-2/3 p-2">
						<div className="wh-box mt-4 first:m-0">
							<div className="table-head">
								<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">
									Activity Insights
								</h3>
								<div className="table-head-right !justify-end !self-center">
									<div className="inline-flex flex-wrap gap-1">
										{(["hour", "day", "week"] as const).map((p) => (
											<span
												onClick={() => setPeriod(p)}
												key={p}
												className={`table-head-btn ${period === p ? "active" : ""}`}
											>
												{p[0].toUpperCase() + p.slice(1)}
											</span>
										))}
									</div>
								</div>
							</div>
							<div className="mt-4">
								<AgentTotalsBar
									loading={isFetching}
									error={isError}
									period={period}
									data={data}
									onRetry={refetch}
									onChangePeriod={(p) => setPeriod(p)}
									topN={5}
								/>
								{/* <AgentTotalsBar
                                loading={isFetching}
                                error={isError}
                                items={data?.items ?? []}
                                onRetry={refetch}
                            /> */}

								{/* <img src="/images/dummy/graph.png" alt="" className="w-full h-auto" /> */}
							</div>
						</div>
					</div>
				)}

				<div className={`w-full p-2 ${shouldFetch ? "lg:w-1/3" : ""}`}>
					<div className="wh-box mt-4 first:m-0 min-h-full">
						<div className="space-y-6">
							{/* Header */}
							<div className="text-center">
								<img
									src="/images/icons/subscription-icon.svg"
									alt=""
									className="w-15 h-auto mx-auto mb-4"
								/>
								<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">
									Subscription Information
								</h3>
							</div>

							{/* Current Plan */}
							<div className="text-center space-y-3">
								<div className="flex items-center justify-center gap-2">
									<span
										className={`px-2 py-1 text-xs font-medium rounded-full ${getCurrentPlan ? "bg-warning-200" : "bg-gray-100 text-gray-600"}`}
									>
										{getCurrentPlan ? `${getCurrentPlan.name} Plan` : "No Active Plan"}
									</span>
									{currentSubscription?.status && (
										<span
											className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(currentSubscription.status)}`}
										>
											{getStatusText(currentSubscription.status)}
										</span>
									)}
								</div>

								{/* {currentSubscription?.window?.end && (
										<p className="text-gray-500 text-sm">
											Next Billing: {formatDate(currentSubscription.window.end)}
										</p>
									)} */}
								{/* Billing Period Info */}
								{currentSubscription && (
									<div className="text-center text-xs text-gray-500 space-y-1">
										{currentSubscription.window && (
											<p>
												Billing Period: {formatDate(currentSubscription.window.start)} -{" "}
												{formatDate(currentSubscription.window.end)}
											</p>
										)}
										{currentSubscription.window?.end && (
											<p>Days Remaining: {currentSubscription.window.daysRemaining}</p>
										)}
									</div>
								)}
							</div>

							{/* Usage Summary */}
							{/*  */}

							{/* Quick Actions */}
							<div className={`space-y-3 ${shouldFetch ? "" : "w-80 max-w-full mx-auto"}`}>
								{getNextUpgradePlan && (
									<button
										className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-xs text-white font-semibold rounded-[8px] transition cursor-pointer outline-none w-full"
										onClick={() => navigate(`/dashboard/subscription-plans`)}
									>
										{currentSubscription?.status === "trialing"
											? "Convert Trial to Paid"
											: `Upgrade`}
									</button>
								)}
								{user?.roleWithPermission?.slug === "subscriber" && (
									<button
										className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-600 text-xs text-gray-900 dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none w-full"
										onClick={() => navigate("/dashboard/subscription-plans")}
									>
										Manage Subscription
									</button>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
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

export default SubscriberDashboardPage;
