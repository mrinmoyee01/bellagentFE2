import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
	Box,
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
// import { MoreVertical } from "lucide-react";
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
					<h2 className="text-gray-900 dark:text-white text-lg font-semibold">Advanced SupportFlow</h2>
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
										<TableCell className="!align-middle">{msg.id}</TableCell>
										<TableCell className="!align-middle">{msg.senderAddress}</TableCell>
										<TableCell className="!align-middle">{msg.userName || "—"}</TableCell>
										<TableCell className="!align-middle">{msg.status}</TableCell>
										<TableCell className="!align-middle">
											{msg.transferToHuman ? "Yes" : "No"}
										</TableCell>
										<TableCell className="!align-middle">
											{new Date(msg.createdAt).toLocaleString()}
										</TableCell>
										<TableCell align="right" className="!align-middle">
											<IconButton
												type="button"
												className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
												onClick={(e) => handleMenuOpen(e, msg.id)}
											>
												<img
													src="/images/icons/edit-dots-dark-icon.svg"
													alt=""
													className="w-5 dark:brightness-1 dark:invert"
												/>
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
						<Pagination
							count={totalPages}
							page={page}
							onChange={(_, value) => setPage(value)}
							color="primary"
							shape="rounded"
						/>
					</Box>
				)}
			</div>
		</>
	);
};

export default AiAgentConversationListPage;
