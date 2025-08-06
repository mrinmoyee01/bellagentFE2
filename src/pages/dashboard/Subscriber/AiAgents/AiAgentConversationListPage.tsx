// src/pages/dashboard/Subscriber/AiAgents/AiAgentConversationListPage.tsx
import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Pagination } from "@mui/material";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListInboundMessagesQuery, type InboundMessage } from "@/store/api/hooksApi";

const AiAgentConversationListPage: React.FC = () => {
    const { agentId } = useParams<{ agentId: string }>();
    const [page, setPage] = useState(1);
    const limit = 10;

    const { data, isLoading, isError } = useListInboundMessagesQuery({
        page,
        limit,
        agentId,
        status: undefined,
        transferToHuman: undefined,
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
                <Typography color="error">Error fetching inbound messages.</Typography>
            </Box>
        );
    }

    const items: InboundMessage[] = data?.items || [];
    const total = data?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Inbound Messages
            </Typography>

            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <strong>ID</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Sender</strong>
                            </TableCell>
                            <TableCell>
                                <strong>User Name</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Status</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Human?</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Created At</strong>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No data available.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((msg) => (
                                <TableRow key={msg.id}>
                                    <TableCell>{msg.id}</TableCell>
                                    <TableCell>{msg.senderAddress}</TableCell>
                                    <TableCell>{msg.userName || "—"}</TableCell>
                                    <TableCell>{msg.status}</TableCell>
                                    <TableCell>{msg.transferToHuman ? "Yes" : "No"}</TableCell>
                                    <TableCell>{new Date(msg.createdAt).toLocaleString()}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {items.length > 0 && (
                <Box display="flex" justifyContent="center" mt={4}>
                    <Pagination count={totalPages} page={page} onChange={(_, value) => setPage(value)} color="primary" shape="rounded" />
                </Box>
            )}
        </Box>
    );
};

export default AiAgentConversationListPage;
