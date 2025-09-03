import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Box, Avatar, CircularProgress, Typography } from "@mui/material";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListConversationHistoryQuery, type ConversationItem } from "@/store/api/hooksApi"; // data for non-template convo
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi"; // to fetch agent meta (name, avatar)
import { pagePaths } from "@/configs/pagePaths";
import BackButton from "@/components/ui/BackButton";

const SCROLL_THRESHOLD = 100; // px from bottom
const PAGE_LIMIT = 10;

const AiAgentConversationDetailsPage: React.FC = () => {
    const navigate = useNavigate();
    // IMPORTANT: route must include ":agentId" and ":messageId"
    const { agentId, messageId } = useParams<{ agentId: string; messageId: string }>();

    const containerRef = useRef<HTMLDivElement>(null);

    const [page, setPage] = useState(1);
    const [allMessages, setAllMessages] = useState<ConversationItem[]>([]);

    // conversation history for this inbound message
    const { data, isLoading, isFetching, isError } = useListConversationHistoryQuery(
        { messageId: messageId!, page, limit: PAGE_LIMIT, search: undefined },
        { refetchOnMountOrArgChange: true }
    );

    // fetch agent meta for right panel
    const { data: agent } = useGetAiAgentQuery(agentId!, { skip: !agentId });

    // accumulate pages
    useEffect(() => {
        if (!data) return;
        setAllMessages(prev => (page === 1 ? data.items : [...prev, ...data.items]));
    }, [data, page]);

    // infinite scroll handler
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const onScroll = () => {
            if (!data || isFetching) return;
            const { scrollTop, scrollHeight, clientHeight } = el;
            const totalPages = Math.ceil((data.total || 0) / PAGE_LIMIT);
            if (scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD && page < totalPages) {
                setPage(p => p + 1);
            }
        };

        el.addEventListener("scroll", onScroll);
        return () => el.removeEventListener("scroll", onScroll);
    }, [data, isFetching, page]);

    // util: initials for avatar fallback
    const getInitials = (name?: string) => {
        if (!name) return "?";
        return name.split(" ").map(n => n[0]).join("").toUpperCase();
    };

    // actions
    const handleView = (id: string) => navigate(pagePaths.aiAgent.showRunsCard3(id));
    const handleExportCSV = () => {
        if (allMessages.length === 0) {
            alert("No messages to export.");
            return;
        }
        // build csv
        const headers = ["ID", "Send By", "Message", "Created At"];
        const rows = allMessages.map(msg => [
            msg.id,
            msg.sendBy,
            msg.message.replace(/"/g, '""'),
            dayjs(msg.createdAt).format("YYYY-MM-DD HH:mm:ss"),
        ]);

        const csvContent =
            [headers, ...rows].map(r =>
                r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")
            ).join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `conversation_${messageId}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) {
        return (
            <Box className="min-h-[400px] flex items-center justify-center">
                <SectionLazyLoader />
            </Box>
        );
    }
    if (isError) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">Error loading conversation history.</Typography>
            </Box>
        );
    }

    // derive conversation start (fallback if no state)
    const conversationStart = allMessages[0]?.createdAt;

    return (
        <>
            <div className="flex items-center pb-4">
                <div className="relative pl-9.5">
                    <BackButton />
                    <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold">
                        Conversation Details
                    </h2>
                </div>
            </div>

            <div className="flex max-h-[calc(100%-48px)]">
                {/* LEFT: transcript */}
                <div className="w-full flex-1 pr-6">
                    <div className="w-full flex flex-col border-1 border-[#B9B9B9] dark:border-gray-500 rounded-[10px] p-4 mt-4 [&:first-child]:mt-0 h-full">
                        <div className="flex flex-col relative pr-13 pb-4 min-h-12">
                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">
                                Conversation Transcript
                            </h3>
                            <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">
                                {conversationStart ? dayjs(conversationStart).format("ddd, MMM DD, YYYY, hh:mm A") : "--"}
                            </span>
                        </div>

                        <div className="flex flex-col h-full overflow-auto flex-1" ref={containerRef}>
                            {allMessages.length === 0 && <span>No messages yet.</span>}

                            {allMessages.map((msg) => {
                                const isUser = msg.sendBy === "user";
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col mt-6 [&:first-child]:mt-0 ${isUser ? '' : 'items-end'}`}
                                    >
                                        <div className="flex items-start max-w-[700px]">
                                            {isUser && (
                                                <Avatar alt="User" src=" " sx={{ width: 54, height: 54 }} />
                                            )}
                                            <div className="inline-flex flex-col max-w-[calc(100%-70px)] pl-4">
                                                <div
                                                    className={`flex flex-col max-w-full border shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] rounded-[8px] p-4 text-[16px] leading-[24px] whitespace-pre-wrap break-words ${isUser
                                                        ? 'bg-[#FBFBFD] border-gray-300 text-black dark:bg-gray-800 dark:text-white dark:border-gray-500'
                                                        : 'bg-brand-600 border-brand-400 text-white'
                                                        }`}
                                                >
                                                    <p className="w-full whitespace-pre-wrap break-words">{msg.message}</p>
                                                    <span className={`mt-4 ${isUser ? 'text-gray-500' : ''}`}>
                                                        {dayjs(msg.createdAt).format("DD MMM YYYY, hh:mm A")}
                                                    </span>
                                                </div>
                                            </div>
                                            {!isUser && (
                                                <Avatar sx={{ ml: 1 }} alt={agent?.name || "System"} src={agent?.profilePic || undefined}>
                                                    {!agent?.profilePic && getInitials(agent?.name)}
                                                </Avatar>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {isFetching && page > 1 && (
                                <Box display="flex" justifyContent="center" mt={2}>
                                    <CircularProgress size={24} />
                                </Box>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT: details + action */}
                <div className="flex flex-col flex-flow w-[300px]">
                    <div className="w-full flex flex-col border-1 border-[#B9B9B9] dark:border-gray-500 rounded-[10px] p-4 mt-4 [&:first-child]:mt-0">
                        <h3 className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold mb-5">
                            Conversation Details
                        </h3>
                        <div>
                            <div className="border-b border-b-[#C3C3C3] dark:border-b-gray-600 py-3 [&:last-child]:border-none [&:last-child]:pb-0 [&:first-child]:pt-0 flex items-start">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-7.5 h-auto" />
                                <div className="flex flex-col w-full flex-1 pl-3">
                                    <span className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">AI Agent</span>
                                    <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">{agent?.name || "--"}</span>
                                </div>
                            </div>
                            <div className="border-b border-b-[#C3C3C3] dark:border-b-gray-600 py-3 [&:last-child]:border-none [&:last-child]:pb-0 [&:first-child]:pt-0 flex items-start">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-7.5 h-auto" />
                                <div className="flex flex-col w-full flex-1 pl-3">
                                    <span className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">Date &amp; Time</span>
                                    <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">
                                        {conversationStart ? dayjs(conversationStart).format("ddd, MMM DD, YYYY, hh:mm A") : "--"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full flex flex-col border-1 border-[#B9B9B9] dark:border-gray-500 rounded-[10px] p-4 mt-4 [&:first-child]:mt-0">
                        <h3 className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold mb-5">Action</h3>
                        <div>
                            <button
                                className="w-full flex items-center gap-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white border border-[#DEDEDE] dark:border-gray-600 rounded-[10px] px-5 py-2 text-[18px] leading-[22px] font-semibold min-h-12 mt-4 [&:first-child]:mt-0 cursor-pointer transition-all duration-400 dark:[&>img]:filter dark:[&>img]:brightness-0 dark:[&>img]:invert outline-none"
                                onClick={() => handleView(agentId!)}
                            >
                                <img src="/images/icons/view-agent.svg" alt="" className="h-5 w-auto" /> View Agent
                            </button>
                            <button
                                className="w-full flex items-center gap-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white border border-[#DEDEDE] dark:border-gray-600 rounded-[10px] px-5 py-2 text-[18px] leading-[22px] font-semibold min-h-12 mt-4 [&:first-child]:mt-0 cursor-pointer transition-all duration-400 dark:[&>img]:filter dark:[&>img]:brightness-0 dark:[&>img]:invert outline-none"
                                onClick={handleExportCSV}
                            >
                                <img src="/images/icons/view-agent.svg" alt="" className="h-5 w-auto" /> Export Conversation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AiAgentConversationDetailsPage;
