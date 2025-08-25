import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pagination, Box, TextField, InputAdornment, FormControl, InputLabel, Select, MenuItem, Tooltip } from "@mui/material";
import { Search as SearchIcon } from "lucide-react";

import { ConfirmationModal } from "@/components";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentsQuery, useDeleteAiAgentMutation, useLazyGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { useGetTemplatesQuery } from "@/store/api/templateApi";

const AiAgentListPage = () => {
    const navigate = useNavigate();
    const { hasPermission, getResourcePermissions } = usePermissions();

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

    const limit = 12;
    const { data: templates } = useGetTemplatesQuery();
    const { data: paged, isLoading, isError, isFetching, refetch } = useGetAiAgentsQuery({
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

    // Get AI agents permissions
    const aiAgentsPermissions = getResourcePermissions('ai-agents');

    // Check if user has view permissions
    if (!aiAgentsPermissions.canView) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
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

    const handlePreview = (id: string) => {
        navigate(pagePaths.aiAgent.showRunsCard3(id));
    };

    const handleEdit = async (id: string) => {
        const res = await getAIAgentById(id).unwrap();
        if (res && res?.template?.id) {
            navigate(pagePaths.aiAgent.editAiAgent(id));
        }
    };

    // if (isLoading) return <div className="p-8">Loading agents…</div>;
    if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;

    const SkeletonCard = () => (
        <div className="flex flex-col w-1/3 p-4 animate-pulse">
            <div className="flex flex-col border border-gray-300 rounded-[10px] p-5.5">
                <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-gray-300"></div>
                    <div className="ml-4 flex-1 space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                </div>
                <div className="h-6 w-1/2 bg-gray-200 rounded-full mb-6"></div>
                <div className="h-0.5 w-full bg-gray-300 mb-6"></div>
                <div className="flex gap-2">
                    <div className="h-10 w-full bg-gray-300 rounded-full"></div>
                    <div className="h-10 w-full bg-gray-300 rounded-full"></div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold">Start creating AI Agents</h2>
                {aiAgentsPermissions.canManage && (
                    <div className="ml-auto" onClick={() => navigate("/dashboard/ai-agents/add")}>
                        <button
                            type="button"
                            className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            + New Agent
                        </button>
                    </div>
                )}
            </div>

            <div className="pt-8">
                <Box className="flex flex-wrap -mx-2 -mt-2 mb-6">
                    <div className="w-full sm:w-2/4 md:w-full lg:w-2/4 p-2">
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
                    <div className="w-1/2 sm:w-1/4 md:w-1/2 lg:w-1/4 p-2">
                        <FormControl size="small" className="w-full">
                            <InputLabel>Template</InputLabel>
                            <Select
                                value={templateId}
                                label="Template"
                                onChange={(e) => {
                                    setTemplateId(e.target.value as string);
                                    setPage(1);
                                }}
                            >
                                <MenuItem value="">All Templates</MenuItem>
                                {(templates || []).map((t: any) => (
                                    <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>
                    <div className="w-1/2 sm:w-1/4 md:w-1/2 lg:w-1/4 p-2">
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
                    <div className="w-1/2 sm:w-1/4 md:w-1/2 lg:w-1/4 p-2">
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
                </Box>
                {/* Empty state when no agents after search/filter */}
                {!isLoading && !isFetching && agents.length === 0 && (
                    <div className="w-full py-12 flex flex-col items-center justify-center text-center">
                        {/* simple visual hint */}
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                            {/* Using existing SearchIcon import */}
                            <SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" />
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 font-medium">
                            No data found
                        </p>
                        {search.trim() && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try changing your search.</p>
                        )}
                    </div>
                )}
                <div className="flex flex-wrap -m-2 lg:-m-4">
                    {isLoading || isFetching
                        ? Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
                        : agents.map((aa) => (
                            <div key={aa.id} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
                                <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-3 lg:p-5.5 h-full">
                                    <div className="flex gap-2 md:flex-col lg:flex-row items-start lg:items-center">
                                        <div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
                                            <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                                <img
                                                    src={aa.profilePic || "/images/dummy/user-2.png"}
                                                    alt=""
                                                    className="w-full h-full object-cover object-top object-center"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex w-full flex-nowrap items-start relative">
                                            <div className="inline-flex flex-col pr-2 gap-1">
                                                <span className="text-gray-900 dark:text-white text-md xl:text-lg font-semibold">{aa.name} </span>
                                                <span className="text-gray-600 dark:text-gray-300 text-sm">{aa.crmMailId} </span>
                                            </div>
                                            <span
                                                ref={aa.id === openMenuId ? menuRef : null}
                                                onClick={() => setOpenMenuId(openMenuId === aa.id ? null : aa.id)}
                                                className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700"
                                            >
                                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </span>
                                            {openMenuId === aa.id && (
                                                <div className="min-w-21 bg-white dark:bg-gray-800 rounded rounded-[10px] shadow-lg absolute top-0 right-0">
                                                    <div className="">
                                                        {aiAgentsPermissions.canManage && (
                                                            <Tooltip title="Reconfigure the agent and redeploy if needed" arrow placement="left">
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
                                                        <Tooltip title="View logs of the deployed agent" arrow placement="left">
                                                            <button
                                                                type="button"
                                                                onClick={() => handlePreview(aa.id)}
                                                                className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
                                                            >
                                                                <img
                                                                    src="/images/icons/preview-icon.svg"
                                                                    alt=""
                                                                    className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
                                                                />
                                                                <span>Preview</span>
                                                            </button>
                                                        </Tooltip>
                                                        {aa?.template?.name === "Intercom Auto-Responder for AI-Driven Customer Support" && (
                                                            <button
                                                                type="button"
                                                                onClick={() => navigate(pagePaths.aiAgent.conversations(aa.id))}
                                                                className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
                                                            >
                                                                <img
                                                                    src="/images/icons/preview-icon.svg"
                                                                    alt=""
                                                                    className="w-3.5 mr-1.5 dark:filter dark:brightness-0 dark:invert"
                                                                />
                                                                <span>Conversation</span>
                                                            </button>
                                                        )}
                                                        {aa?.template?.name === "Inbound Lead Qualifier" && (
                                                            <button
                                                                type="button"
                                                                onClick={() => navigate(pagePaths.aiAgent.template1_conversations(aa.id))}
                                                                className="flex w-full items-center text-xs text-gray-600 dark:text-white px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
                                                            >
                                                                <img
                                                                    src="/images/icons/preview-icon.svg"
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
                                                                className="flex w-full items-center text-xs text-[#FF1A1A] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 dark:hover:bg-gray-700 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
                                                            >
                                                                <img src="/images/icons/delete-icon.svg" alt="" className="w-3.5 mr-1.5" />
                                                                <span>{deletingIds.includes(aa.id) ? "Deleting…" : "Delete"} </span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-start gap-2 mt-4">
                                        <span className="text-gray-600 dark:text-white text-sm bg-gray-100 dark:bg-gray-600 rounded rounded-[20px] px-3 py-2.5">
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

            <ConfirmationModal
                open={confirmOpen}
                title="Delete AI Agent?"
                description={
                    <>
                        Are you sure you want to permanently delete <strong>{toDelete?.name}</strong>? This action cannot be undone.
                    </>
                }
                loading={toDelete ? deletingIds.includes(toDelete.id) : false}
                onConfirm={handleConfirmDelete}
                onCancel={closeConfirm}
            />
        </>
    );
};

export default AiAgentListPage;
