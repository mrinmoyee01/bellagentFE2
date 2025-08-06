import React, { useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Pagination, Button } from "@mui/material";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListConversationHistoryQuery, type ConversationItem } from "@/store/api/hooksApi";
import { pagePaths } from "@/configs/pagePaths";

const AiAgentConversationDetailsPage: React.FC = () => {
    const { agentId, messageId } = useParams<{ agentId: string; messageId: string }>();
    const [page, setPage] = useState(1);
    const limit = 10;

    const { data, isLoading, isError } = useListConversationHistoryQuery({
        messageId: messageId!,
        page,
        limit,
        search: undefined,
    });

    if (isLoading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <SectionLazyLoader />
            </div>
        );
    }

    if (isError) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">Error fetching conversation history.</Typography>
            </Box>
        );
    }

    const items: ConversationItem[] = data?.items || [];
    const total = data?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return (
        <Box>
            <Box mb={2} display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="h6">Conversation Details</Typography>
                <Button component={RouterLink} to={pagePaths.aiAgent.conversations(agentId!)} size="small">
                    ← Back to list
                </Button>
            </Box>

            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <strong>By</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Message</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Status</strong>
                            </TableCell>
                            <TableCell>
                                <strong>To Human?</strong>
                            </TableCell>
                            <TableCell>
                                <strong>When</strong>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No conversation history.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell>{c.sendBy}</TableCell>
                                    <TableCell sx={{ whiteSpace: "pre-wrap" }}>{c.message}</TableCell>
                                    <TableCell>{c.status}</TableCell>
                                    <TableCell>{c.transferToHuman ? "Yes" : "No"}</TableCell>
                                    <TableCell>{new Date(c.createdAt).toLocaleString()}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {items.length > 0 && (
                <Box display="flex" justifyContent="center" mt={4}>
                    <Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" shape="rounded" />
                </Box>
            )}
        </Box>
    );
};

export default AiAgentConversationDetailsPage;
