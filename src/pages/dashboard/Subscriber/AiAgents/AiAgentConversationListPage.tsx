import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Button, CircularProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { useListInboundMessagesQuery, type InboundMessage } from "@/store/api/hooksApi";

const AiAgentConversationListPage: React.FC = () => {
    const { agentId } = useParams<{ agentId: string }>();

    // pagination state
    const [page, setPage] = useState(1);
    const limit = 10;

    // optional filters (hardcoded here; you can wire up inputs later)
    const statusFilter = undefined;
    const transferFilter = undefined;

    const { data, isLoading, isError } = useListInboundMessagesQuery({
        page,
        limit,
        agentId,
        status: statusFilter,
        transferToHuman: transferFilter,
    });

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                <CircularProgress />
            </Box>
        );
    }
    if (isError || !data) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">Error fetching inbound messages.</Typography>
            </Box>
        );
    }

    const { items, total } = data;
    const totalPages = Math.ceil(total / limit);

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Inbound Messages (Page {page} of {totalPages})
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
                        {items.map((msg: InboundMessage) => (
                            <TableRow key={msg.id}>
                                <TableCell>{msg.id}</TableCell>
                                <TableCell>{msg.senderAddress}</TableCell>
                                <TableCell>{msg.userName || "—"}</TableCell>
                                <TableCell>{msg.status}</TableCell>
                                <TableCell>{msg.transferToHuman ? "Yes" : "No"}</TableCell>
                                <TableCell>{new Date(msg.createdAt).toLocaleString()}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box display="flex" justifyContent="space-between">
                <Button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                    Previous
                </Button>
                <Button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                    Next
                </Button>
            </Box>
        </Box>
    );
};

export default AiAgentConversationListPage;
