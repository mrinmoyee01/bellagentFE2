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
import { pagePaths } from "@/configs/pagePaths";
import { useListInboundConversationsQuery, type InboundMessage, } from "@/store/api/inboundApi";
import BackButton from "@/components/ui/BackButton";

const AiAgentTemplate1ConversationListPage: React.FC = () => {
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

    const handleDetails = (item: any) => {
        // navigate(pagePaths.aiAgent.template1_conversationDetails(agentId!, id));
        navigate(
            pagePaths.aiAgent.template1_conversationDetails(agentId!, item.id),
            { state: { agent: item.agent, createdAt: item.createdAt } }
        );
        handleMenuClose(item.id);
    };

    const { data, isLoading, isError } = useListInboundConversationsQuery({
        page,
        limit,
        agentId,
        status: undefined,
        isCalendyLinkShared: false,
        isConversationEnd: false,
        isCrmSyncSkip: false,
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

    const items: InboundMessage[] = data?.data || [];
    const total = data?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return (
        <div className="flex flex-wrap items-start gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
            <div className="relative pl-9.5">
                <BackButton />
                <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Inbound Lead Qualifier</h2>
            </div>
            <div className="mt-3">
                <TableContainer>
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
                                    <strong>Calendy Link Shared</strong>
                                </TableCell>
                                <TableCell>
                                    <strong>Conversation End</strong>
                                </TableCell>
                                <TableCell>
                                    <strong>Crm Sync Skip</strong>
                                </TableCell>
                                <TableCell>
                                    <strong>Created At</strong>
                                </TableCell>
                                <TableCell align="right">
                                    <strong>Action</strong>
                                </TableCell>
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
                                        <TableCell>{msg.isCalendyLinkShared ? "Yes" : "No"}</TableCell>
                                        <TableCell>{msg.isConversationEnd ? "Yes" : "No"}</TableCell>
                                        <TableCell>{msg.isCrmSyncSkip ? "Yes" : "No"}</TableCell>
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
                                                <MenuItem onClick={() => handleDetails(msg)}>Details</MenuItem>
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
        </div>
    );
};

export default AiAgentTemplate1ConversationListPage;
