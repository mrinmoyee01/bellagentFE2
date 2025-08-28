import * as React from "react";
import { Chip, Menu, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { UserCircle, RefreshCw, Link } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AgentTotalsBar from "./components/AgentTotalsBar";

import {
    useGetAgentPublishCountsQuery,
    useGetWeeklyFlowRunCompareQuery,
    useGetAiAgentsQuery,
    useGetAgentFlowRunTotalsQuery,
} from "@/store/api/aiAgentApi";
import SearchInput from "@/components/ui/SearchInput";
import { pagePaths } from "@/configs/pagePaths";

const SubscriberDashboardPage = () => {
    const navigate = useNavigate();

    const [menuAnchor, setMenuAnchor] = React.useState<HTMLElement | null>(null);
    const [selectedAgentId, setSelectedAgentId] = React.useState<string | null>(null);


    const [period, setPeriod] = React.useState<"hour" | "day" | "week">("hour");
    const { data, isFetching, isError, refetch } = useGetAgentFlowRunTotalsQuery({ period });

    const { data: publishCounts, isLoading: loadingPublish } = useGetAgentPublishCountsQuery();
    const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyFlowRunCompareQuery();

    // ---- Filters state (search + date + sort) ----
    const [filters, setFilters] = React.useState<{
        search: string;
        startDate: string; // YYYY-MM-DD
        endDate: string;   // YYYY-MM-DD
        sortBy: string;
        sortOrder: "ASC" | "DESC";
    }>({
        search: "",
        startDate: "",
        endDate: "",
        sortBy: "createdAt",
        sortOrder: "DESC",
    });


    // Fetch agents with filters
    const { data: agentsPaged, isLoading: loadingAgents } = useGetAiAgentsQuery({
        page: 1,
        limit: 10,
        search: filters.search || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
    });
    const agents = agentsPaged?.data ?? [];

    // derive values
    const activeNow = publishCounts?.active ?? 0; // from /agents/stats/publish-count
    const weeklyTasks = weekly?.thisWeek ?? 0;    // from /flow-runs/stats/weekly-compare
    const weeklyPct =
        weekly && weekly.lastWeek > 0
            ? Math.round((weekly.delta / weekly.lastWeek) * 100)
            : 0;


    const stats = [
        { icon: <UserCircle size={20} />, label: "Active now", value: loadingPublish ? "…" : String(activeNow), percentage: "" },
        { icon: <RefreshCw size={20} />, label: "Weekly Tasks Ran", value: loadingWeekly ? "…" : String(weeklyTasks), percentage: loadingWeekly ? "" : String(weeklyPct) },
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
                console.log(e)
                // ignore if already removed
            }
        }
        setMenuAnchor(null);
        setSelectedAgentId(null);
    };

    const handleEdit = () => {
        if (!selectedAgentId) return;
        // navigate to edit page using selectedAgentId
        navigate(pagePaths.aiAgent.editAiAgent(selectedAgentId));
        handleMenuClose();
    };

    const handleViewLogs = () => {
        if (!selectedAgentId) return;
        // navigate to logs page using selectedAgentId
        navigate(pagePaths.aiAgent.showRunsCard3(selectedAgentId));
        handleMenuClose();
    };

    return (
        <>
            {/* Page Header */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                    Welcome to Bellagent
                </h1>
                {/* <p className="text-sm text-muted-foreground">
                    Your no-code AI workspace to build and deploy intelligent agents effortlessly.
                </p> */}
            </div>

            {/* Dashboard Content Placeholder */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 hidden">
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
                    <p className="text-sm text-muted-foreground mt-2">
                        Monitor your recent AI actions and events.
                    </p>
                </div>
            </div>

            <div className="hidden sm:block mt-4 first:m-0">
                <div className="flex flex-wrap -m-2">
                    {stats.map(({ icon, label, value, percentage }) => (
                        <div key={label} className="sm:w-1/3 md:w-1/2 lg:w-1/3 p-2 flex flex-col">
                            <div className="card-box">
                                <span className="icon">{icon}</span>
                                <div className="flex flex-col w-full flex-1">
                                    <span className="sub-nm">{label}</span>
                                    <h6>
                                        {value}
                                        {!!percentage && <span className="perc"><img src="/images/icons/arrow-up-right.svg" alt="" /> {percentage}%</span>}
                                    </h6>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="wh-box mt-4 first:m-0">
                <div className="table-head">
                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">AI Agents</h3>
                    <div className="table-head-right">
                        <div className="table-head-filter">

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
                                    </button>
                                </div>
                            </div> */}

                            <div className="box w-full !max-w-full sm:!max-w-[220px]">
                                <SearchInput
                                    placeholder="Search agents…"
                                    value={filters.search}
                                    debounceMs={500}
                                    onChange={(val) =>
                                        setFilters((f) => ({ ...f, search: val }))
                                    }
                                    className="w-full"
                                />
                            </div>

                            <div className="box flex items-center gap-2">
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) =>
                                        setFilters((f) => ({ ...f, startDate: e.target.value }))
                                    }
                                    className="w-full h-9 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                                />
                                <span className="text-sm text-gray-500">to</span>
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) =>
                                        setFilters((f) => ({ ...f, endDate: e.target.value }))
                                    }
                                    className="w-full h-9 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                                />
                            </div>

                            <div className="box flex items-center gap-2">
                                <select
                                    value={filters.sortBy}
                                    onChange={(e) =>
                                        setFilters((f) => ({ ...f, sortBy: e.target.value }))
                                    }
                                    className="w-full h-9 p-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                                >
                                    <option value="createdAt">Created At</option>
                                    <option value="name">Name</option>
                                    {/* add more fields if backend allows */}
                                </select>
                                <select
                                    value={filters.sortOrder}
                                    onChange={(e) =>
                                        setFilters((f) => ({ ...f, sortOrder: e.target.value as "ASC" | "DESC" }))
                                    }
                                    className="w-full h-9 p-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                                >
                                    <option value="DESC">Desc</option>
                                    <option value="ASC">Asc</option>
                                </select>
                            </div>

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
                                    onClick={() => navigate(pagePaths.aiAgent.add)}
                                    className="py-1 px-3 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white text-sm font-semibold rounded-[8px] transition cursor-pointer outline-none">Add AI Agents</button>
                            </div>

                        </div>
                    </div>
                </div>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {["Sr No.", "Agent Name", "Template", "Status", "Action"].map((h, idx) => (
                                    <TableCell key={h} align={idx === 5 ? "right" : "left"}>
                                        {h}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loadingAgents ? (
                                <TableRow><TableCell colSpan={5}>Loading…</TableCell></TableRow>
                            ) : agents.length === 0 ? (
                                <TableRow><TableCell colSpan={5}>No agents found.</TableCell></TableRow>
                            ) : (
                                agents.map((u, i) => (
                                    <TableRow key={u.id}>
                                        <TableCell className="!align-middle">{i + 1}</TableCell>
                                        <TableCell className="!align-middle">
                                            <span className="block min-w-[200px]">{u.name}</span>
                                        </TableCell>
                                        <TableCell className="!align-middle">
                                            <span className="block min-w-[160px]">{u.template?.name ?? "—"}</span></TableCell>
                                        <TableCell className="!align-middle"> {u.isPublished ? "Active" : "Inactive"}</TableCell>
                                        <TableCell className="!align-middle" align="right">
                                            <button
                                                className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                                                // onClick={userDropdownClick}
                                                onClick={(e) => handleRowMenuOpen(e, u.id)}
                                                type="button"
                                                aria-haspopup="true"
                                            >
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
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
                                    </TableRow>
                                ))
                            )}


                        </TableBody>
                    </Table>
                </TableContainer>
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

            <div className="flex flex-wrap -m-2 pt-4">
                <div className="w-full lg:w-2/3 p-2">
                    <div className="wh-box mt-4 first:m-0">
                        <div className="table-head">
                            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">Data Preparation</h3>
                            <div className="table-head-right !justify-end !self-center">
                                <div className="inline-flex flex-wrap gap-1">
                                    {(["hour", "day", "week"] as const).map(p => (
                                        <span
                                            onClick={() => setPeriod(p)}
                                            key={p}
                                            className={`table-head-btn ${period === p ? "active" : ""}`}>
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
                <div className="w-full lg:w-1/3 p-2">
                    <div className="wh-box mt-4 first:m-0 min-h-full">
                        <div className="flex flex-col items-center">
                            <img src="/images/icons/subscription-icon.svg" alt="" className="w-15 h-auto" />
                            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">Subscription Information</h3>
                            <Chip label="Current Plan- Basic" className="mt-2 light-yellow" />
                            <span className="text-gray-500 text-[16] mt-4">Next Billing Date: 2025-06-15</span>
                            <button className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-xs text-white font-semibold rounded-[8px] transition cursor-pointer outline-none w-full max-w-[184px] mt-4">Upgrade to Pro</button>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}



export default SubscriberDashboardPage;
