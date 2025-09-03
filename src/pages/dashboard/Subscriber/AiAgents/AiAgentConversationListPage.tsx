import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Pagination,
    IconButton,
    Menu,
    MenuItem,
} from "@mui/material";
import { MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { useListInboundMessagesQuery, type InboundMessage } from "@/store/api/hooksApi";
import { pagePaths } from "@/configs/pagePaths";
import BackButton from "@/components/ui/BackButton";

const AiAgentConversationListPage: React.FC = () => {
    const navigate = useNavigate();
    const { agentId } = useParams<{ agentId: string }>();
    const [page, setPage] = useState(1);
    const limit = 10;

    // track which row's menu is open
    const [anchorEls, setAnchorEls] = useState<Record<string, HTMLElement | null>>({});

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: string) => {
        setAnchorEls((prev) => ({ ...prev, [id]: event.currentTarget }));
    };
    const handleMenuClose = (id: string) => {
        setAnchorEls((prev) => ({ ...prev, [id]: null }));
    };

    const handleDetails = (id: string) => {
        navigate(pagePaths.aiAgent.conversationDetails(agentId!, id));
        handleMenuClose(id);
    };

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
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                <div className="relative pl-9.5">
                    <BackButton />
                    <h2 className="text-gray-900 dark:text-white text-lg font-semibold">Intercom Auto-Responder for AI-Driven Customer Support</h2>
                </div>
            </div>
            
            <div className="mt-2">
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Sender</TableCell>
                                <TableCell className="whitespace-nowrap">User Name</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell className="whitespace-nowrap">Transfered To Human</TableCell>
                                <TableCell className="whitespace-nowrap">Created At</TableCell>
                                <TableCell align="right">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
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
                                        <TableCell align="right">
                                            <IconButton size="small" onClick={(e) => handleMenuOpen(e, msg.id)}>
                                                <MoreVertical />
                                            </IconButton>
                                            <Menu
                                                anchorEl={anchorEls[msg.id]}
                                                open={Boolean(anchorEls[msg.id])}
                                                onClose={() => handleMenuClose(msg.id)}
                                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                                transformOrigin={{ vertical: "top", horizontal: "right" }}
                                            >
                                                <MenuItem onClick={() => handleDetails(msg.id)}>Details</MenuItem>
                                            </Menu>
                                        </TableCell>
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
            </div>
        </>
    );
};

export default AiAgentConversationListPage;
