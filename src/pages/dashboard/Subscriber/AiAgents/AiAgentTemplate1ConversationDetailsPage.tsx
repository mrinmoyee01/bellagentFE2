import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, Avatar, CircularProgress, Typography } from "@mui/material";
import dayjs from "dayjs";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListInboundConversationHistoryQuery, type ConversationItem } from "@/store/api/inboundApi";
import { pagePaths } from "@/configs/pagePaths";


const SCROLL_THRESHOLD = 100; // px from bottom
const PAGE_LIMIT = 10;

// Local extension of ConversationItem to include inboundMessage (because API returns it)
interface AgentInfo {
  name?: string;
  profilePic?: string;
}
interface InboundMessage {
  id?: string;
  agent?: AgentInfo;
}
interface ExtendedConversationItem extends ConversationItem {
  inboundMessage?: InboundMessage;
}

const AiAgentTemplate1ConversationDetailsPage: React.FC = () => {
    const navigate = useNavigate();
    const {  agentId, messageId } = useParams<{ agentId: string; messageId: string }>();
     
    const containerRef = useRef<HTMLDivElement>(null);

    const location = useLocation();
    const { agent, createdAt } = location.state || {};

    const [page, setPage] = useState(1);
    // const [allMessages, setAllMessages] = useState<ConversationItem[]>([]);
     const [allMessages, setAllMessages] = useState<ExtendedConversationItem[]>([]);

    const { data, isLoading, isFetching, isError } = useListInboundConversationHistoryQuery(
        { inboundMessageId: messageId!, page, limit: PAGE_LIMIT, search: undefined },
        { refetchOnMountOrArgChange: true }
    );

    // Append or reset messages
    useEffect(() => {
        if (!data) return;
        if (page === 1) {
            setAllMessages(data.data);
        } else {
            setAllMessages((prev) => [...prev, ...data.data]);
        }
    }, [data, page]);

     // scroll handler to load next page
    const handleScroll = () => {
        const el = containerRef.current;
        if (!el || !data) return;
        const { scrollTop, scrollHeight, clientHeight } = el;
        if (scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD && !isFetching && page < Math.ceil(data.total / PAGE_LIMIT)) {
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
        <Box display="flex" gap={2} height="100%">
        {/* Left side - Conversation messages */}
        <Box flex={3} display="flex" flexDirection="column">
            <Typography variant="h6" mb={2}>
            Conversation
            </Typography>

            <Box
            ref={containerRef}
            onScroll={handleScroll}
            sx={{
                flex: 1,
                overflowY: "auto",
                px: 2,
                pb: 2,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                background: "#fafafa",
            }}
            >
            {allMessages.length === 0 && (
                <Typography align="center" color="textSecondary" mt={2}>
                No messages yet.
                </Typography>
            )}

            {allMessages.map((msg) => {
                const isUser = msg.sendBy === "user";
                const agent = msg.inboundMessage?.agent;
                return (
                <Box
                    key={msg.id}
                    display="flex"
                    mb={1.5}
                    justifyContent={isUser ? "flex-start" : "flex-end"}
                >
                    {isUser && (
                    <Avatar sx={{ mr: 1 }} alt="User">
                        U
                    </Avatar>
                    )}
                    <Box
                    sx={{
                        maxWidth: "70%",
                        p: 1.5,
                        bgcolor: isUser ? "#ffffff" : "primary.main",
                        color: isUser ? "text.primary" : "#fff",
                        borderRadius: 2,
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                    }}
                    >
                    <Typography variant="body2">{msg.message}</Typography>
                    <Typography
                        variant="caption"
                        display="block"
                        textAlign="right"
                        mt={0.5}
                        sx={{ opacity: 0.7 }}
                    >
                        {dayjs(msg.createdAt).format("DD MMM YYYY, hh:mm A")}
                    </Typography>
                    </Box>
                    {!isUser && (
                    <Avatar
                        sx={{ ml: 1 }}
                        alt={agent?.name || "System"}
                        src={agent?.profilePic || undefined}
                    >
                        {!agent?.profilePic && getInitials(agent?.name)}
                    </Avatar>
                    )}
                </Box>
                );
            })}

            {isFetching && page > 1 && (
                <Box display="flex" justifyContent="center" mt={2}>
                <CircularProgress size={24} />
                </Box>
            )}
            </Box>
        </Box>

        {/* Right side - Conversation details panel */}
        <Box
            flex={1}
            p={2}
            border={1}
            borderColor="divider"
            borderRadius={1}
            bgcolor="#fff"
            sx={{ minWidth: 280 }}
        >
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
            Conversation Details
            </Typography>

            <Box mb={2}>
            <Typography variant="body2" color="textSecondary">
                AI Agent
            </Typography>
            <Typography variant="body1" fontWeight="500">
               {agent?.name}
            </Typography>
            </Box>

            <Box mb={2}>
            <Typography variant="body2" color="textSecondary">
                Date & Time
            </Typography>
            <Typography variant="body1" fontWeight="500">
                {allMessages.length > 0
                ? dayjs(createdAt).format("ddd, MMM DD, YYYY, hh:mm A")
                : "--"}
            </Typography>
            </Box>

            <Box display="flex" flexDirection="column" gap={1}>
            <Box
                component="button"
                sx={{
                p: 1,
                borderRadius: 1,
                border: 1,
                borderColor: "divider",
                cursor: "pointer",
                textAlign: "center",
                bgcolor: "#f5f5f5",
                }}
                onClick={() => handleView(agentId || '')}
            >
                View Agent
            </Box>
            <Box
                component="button"
                sx={{
                p: 1,
                borderRadius: 1,
                border: 1,
                borderColor: "divider",
                cursor: "pointer",
                textAlign: "center",
                bgcolor: "#f5f5f5",
                }}
                 onClick={handleExportCSV}
            >
                Export Conversation
            </Box>
            </Box>
        </Box>
        </Box>

    );
};

export default AiAgentTemplate1ConversationDetailsPage;
