import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, Avatar, CircularProgress, Typography } from "@mui/material";
import dayjs from "dayjs";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListInboundConversationHistoryQuery, type ConversationItem } from "@/store/api/inboundApi";
import { pagePaths } from "@/configs/pagePaths";
import BackButton from "@/components/ui/BackButton";


const SCROLL_THRESHOLD = 100; // px from bottom
const PAGE_LIMIT = 10;


const AiAgentTemplate1ConversationDetailsPage: React.FC = () => {
    const navigate = useNavigate();
    const { agentId, messageId } = useParams<{ agentId: string; messageId: string }>();

    const containerRef = useRef<HTMLDivElement>(null);

    const location = useLocation();
    const { agent, createdAt } = location.state || {};

    const [page, setPage] = useState(1);
    // const [allMessages, setAllMessages] = useState<ConversationItem[]>([]);
    const [allMessages, setAllMessages] = useState<ConversationItem[]>([]);

    const { data, isLoading, isFetching, isError } = useListInboundConversationHistoryQuery(
        { inboundMessageId: messageId!, page, limit: PAGE_LIMIT, search: undefined },
        { refetchOnMountOrArgChange: true }
    );

    // Append or reset messages
    useEffect(() => {
        if (data && data.data.length > 0) {
            if (page === 1) {
                setAllMessages(data.data);
            } else {
                setAllMessages((prev) => [...prev, ...data.data]);
            }

            // Auto-load ONLY after first page if container is still not filled
            // but avoid triggering if we're already fetching
            const el = containerRef.current;
            if (
                page > 1 &&
                el &&
                el.scrollHeight <= el.clientHeight &&
                page < data.pagination.totalPages &&
                !isFetching
            ) {
                setPage((p) => p + 1);
            }
        }
    }, [data, page, isFetching]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll);
        return () => el.removeEventListener("scroll", handleScroll);
    }, [isFetching, page, data]);

    // scroll handler to load next page
    // scroll handler to load next page
    const handleScroll = () => {
        const el = containerRef.current;
        if (!el || !data) return;
        const { scrollTop, scrollHeight, clientHeight } = el;

        if (
            scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD &&
            !isFetching && // prevent double call while already fetching
            page < data.pagination.totalPages
        ) {
            setPage((p) => p + 1);
        }
    };


    const getInitials = (name?: string) => {
        if (!name) return "?";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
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

    const handleView = (id: string) => {
        navigate(pagePaths.aiAgent.showRunsCard3(id));
    };

    const handleExportCSV = () => {
        if (allMessages.length === 0) {
            alert("No messages to export.");
            return;
        }

        // Prepare CSV headers
        const headers = ["ID", "Send By", "Message", "Created At"];

        // Map messages to CSV rows
        const rows = allMessages.map(msg => [
            msg.id,
            msg.sendBy,
            msg.message.replace(/"/g, '""'), // escape quotes
            // msg.status,
            dayjs(msg.createdAt).format("YYYY-MM-DD HH:mm:ss")
        ]);

        // Combine into CSV string
        const csvContent =
            headers.join(",") +
            "\n" +
            rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");

        // Create a Blob and trigger download
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `conversation_${messageId}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };



    return (
        <>
            <div className="flex flex-wrap items-start gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                <div className="relative pl-9.5">
                    <BackButton />
                    <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Conversation Details</h2>
                </div>
                {/* <div className="ml-auto"></div> */}
            </div>
            <div className="flex max-h-[calc(100%-48px)]">
                <div className="w-full flex-1 pr-6">
                    <div className="w-full flex flex-col border-1 border-[#B9B9B9] dark:border-gray-500 rounded-[10px] p-4 mt-4 [&:first-child]:mt-0 h-full">
                        <div className="flex flex-col relative pr-13 pb-4 min-h-12">
                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">Conversation Transcript</h3>
                            <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">
                                {allMessages.length > 0
                                    ? dayjs(createdAt).format("ddd, MMM DD, YYYY, hh:mm A")
                                    : "--"}
                            </span>

                            {/* <button className="inline-flex items-center justify-center w-12 h-12 bg-brand-600 hover:bg-[var(--brand-500)] rounded-[8px] transition-all duration-400 cursor-pointer outline-none absolute top-0 right-0">
                                <img src="/images/icons/link-icon.svg" alt="" className="w-7 h-auto"/>
                            </button> */}


                        </div>

                        <div className="flex flex-col h-full overflow-auto h-full flex-1"
                            ref={containerRef} >
                            {allMessages.length === 0 && (
                                <span>No messages yet.</span>
                            )}

                            {allMessages.map((msg) => {
                                const isUser = msg.sendBy === "user";
                                const agent = msg.inboundMessage?.agent;
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col mt-6 [&:first-child]:mt-0 ${isUser ? '' : 'items-end'}`}
                                    // justifyContent={isUser ? "flex-start" : "flex-end"}
                                    >
                                        <div className="flex items-start max-w-[700px]">
                                            {isUser && (
                                                <Avatar
                                                    alt="User"
                                                    src=" "
                                                    sx={{ width: 54, height: 54 }}
                                                />
                                            )}
                                            <div className="inline-flex flex-col max-w-[calc(100%-70px)] pl-4">
                                                <div className={`flex flex-col max-w-full border shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] rounded-[8px] p-4 text-[16px] leading-[24px] whitespace-pre-wrap break-words ${isUser ? 'bg-[#FBFBFD] border-gray-300 text-black dark:bg-gray-800 dark:text-white dark:border-gray-500' : 'bg-brand-600 border-brand-400 text-white'}`}>
                                                    <p className="w-full whitespace-pre-wrap break-words">{msg.message}</p>
                                                    <span className={`mt-4 ${isUser ? 'text-gray-500' : ''}`}>{dayjs(msg.createdAt).format("DD MMM YYYY, hh:mm A")}</span>
                                                </div>
                                            </div>
                                            {/* bgcolor: isUser ? "#ffffff" : "primary.main",
                                                color: isUser ? "text.primary" : "#fff", */}
                                            {!isUser && (
                                                <Avatar
                                                    sx={{ ml: 1 }}
                                                    alt={agent?.name || "System"}
                                                    src={agent?.profilePic || undefined}
                                                >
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

                {/* RIGHT PANEL */}
                <div className="flex flex-col flex-flow w-[300px]">
                    <div className="w-full flex flex-col border-1 border-[#B9B9B9] dark:border-gray-500 rounded-[10px] p-4 mt-4 [&:first-child]:mt-0">
                        <h3 className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold mb-5">Conversation Details</h3>
                        <div>
                            <div className="border-b border-b-[#C3C3C3] dark:border-b-gray-600 py-3 [&:last-child]:border-none [&:last-child]:pb-0 [&:first-child]:pt-0 flex items-start">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-7.5 h-auto" />
                                <div className="flex flex-col w-full flex-1 pl-3">
                                    <span className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">AI Agent</span>
                                    <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">{agent?.name}</span>
                                </div>
                            </div>
                            <div className="border-b border-b-[#C3C3C3] dark:border-b-gray-600 py-3 [&:last-child]:border-none [&:last-child]:pb-0 [&:first-child]:pt-0 flex items-start">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-7.5 h-auto" />
                                <div className="flex flex-col w-full flex-1 pl-3">
                                    <span className="text-gray-900 dark:text-white text-[18px] leading-[22px] font-semibold">Date &amp; Time</span>
                                    <span className="text-[#969696] text-[14px] leading-[28px] font-semibold">{allMessages.length > 0
                                        ? dayjs(createdAt).format("ddd, MMM DD, YYYY, hh:mm A")
                                        : "--"}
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
                                onClick={() => handleView(agentId || '')}
                            >
                                <img src="/images/icons/view-agent.svg" alt="" className="h-5 w-auto" /> View Agent
                            </button>
                            <button
                                className="w-full flex items-center gap-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white border border-[#DEDEDE] dark:border-gray-600 rounded-[10px] px-5 py-2 text-[18px] leading-[22px] font-semibold min-h-12 mt-4 [&:first-child]:mt-0 cursor-pointer transition-all duration-400 dark:[&>img]:filter dark:[&>img]:brightness-0 dark:[&>img]:invert outline-none"
                                onClick={handleExportCSV}
                            >
                                <img src="/images/icons/Group.png" alt="" className="h-5 w-auto" /> Export Conversation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>

    );
};

export default AiAgentTemplate1ConversationDetailsPage;
