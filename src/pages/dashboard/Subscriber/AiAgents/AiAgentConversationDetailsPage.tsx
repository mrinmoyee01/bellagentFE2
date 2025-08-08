import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Avatar, CircularProgress, Typography } from "@mui/material";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListConversationHistoryQuery, type ConversationItem } from "@/store/api/hooksApi";

const SCROLL_THRESHOLD = 100; // px from bottom to trigger next load
const PAGE_LIMIT = 10;

const AiAgentConversationDetailsPage: React.FC = () => {
    const { messageId } = useParams<{ messageId: string }>();
    const containerRef = useRef<HTMLDivElement>(null);

    const [page, setPage] = useState(1);
    const [allMessages, setAllMessages] = useState<ConversationItem[]>([]);

    const { data, isLoading, isFetching, isError } = useListConversationHistoryQuery(
        { messageId: messageId!, page, limit: PAGE_LIMIT, search: undefined },
        { refetchOnMountOrArgChange: true }
    );

    // append or reset messages when we get new data
    useEffect(() => {
        if (!data) return;
        if (page === 1) {
            setAllMessages(data.items);
        } else {
            setAllMessages((prev) => [...prev, ...data.items]);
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

    if (isLoading) {
        return (
            <Box className="min-h-[400px] flex items-center justify-center" data-testid="loading">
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

    return (
        <Box display="flex" flexDirection="column" height="100%">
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
                    return (
                        <Box key={msg.id} display="flex" mb={1.5} justifyContent={isUser ? "flex-end" : "flex-start"}>
                            {!isUser && (
                                <Avatar sx={{ mr: 1 }} alt="Agent">
                                    🤖
                                </Avatar>
                            )}
                            <Box
                                sx={{
                                    maxWidth: "70%",
                                    p: 1.5,
                                    bgcolor: isUser ? "primary.main" : "grey.300",
                                    color: isUser ? "primary.contrastText" : "text.primary",
                                    borderRadius: 2,
                                    whiteSpace: "pre-wrap",
                                    wordBreak: "break-word",
                                }}
                            >
                                <Typography variant="body2">{msg.message}</Typography>
                                <Typography variant="caption" display="block" textAlign="right" mt={0.5}>
                                    {new Date(msg.createdAt).toLocaleTimeString()}
                                </Typography>
                            </Box>
                            {isUser && (
                                <Avatar sx={{ ml: 1 }} alt="You">
                                    👤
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
    );
};

export default AiAgentConversationDetailsPage;
