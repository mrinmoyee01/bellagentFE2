import React, { useMemo } from "react";
import {
	Box,
	Button,
	Dialog,
	DialogContent,
	DialogActions,
	Grid,
	Paper,
	Typography,
	IconButton,
	Tooltip,
} from "@mui/material";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { useGetAiAgentQuery } from "@/store/api/aiAgentApi"; // adjust path if needed
import { pagePaths } from "@/configs/pagePaths";

type Props = {
	open: boolean;
	onClose: () => void;
};

const AgentCreatedModal1: React.FC<Props> = ({ open, onClose }) => {
	const { id } = useParams<{ id: string }>();
	const { data: agentInfo, isLoading } = useGetAiAgentQuery(id!, { skip: !id });
	const navigate = useNavigate();

	const EMBED_BASE = typeof window !== "undefined" ? window.location.origin : "";

	const snippet = useMemo(() => {
		if (!agentInfo) return "";
		// escape any user provided fields if needed — simple replace here
		const safeName = (agentInfo.name || "").replace(/"/g, "&quot;");
		return `<script src="${EMBED_BASE}/embed.js" data-bot-slug="${agentInfo.id}" data-agent-id="${agentInfo.id}" data-agent-name="${safeName}" data-widget-path="/chat-bot/index.html"></script>`;
	}, [agentInfo, EMBED_BASE]);

	const shareLink = useMemo(() => {
		if (!agentInfo) return "";
		return `${EMBED_BASE}/chat-bot/index.html?bot=${encodeURIComponent(agentInfo.id)}&page=${encodeURIComponent(EMBED_BASE)}&agentId=${encodeURIComponent(agentInfo.id)}&agentName=${encodeURIComponent(agentInfo.name || "")}`;
	}, [agentInfo, EMBED_BASE]);

	const isPublished = !!agentInfo?.isPublished;

	const handleCopy = async (text: string, label = "Copied") => {
		if (!isPublished) {
			toast.warning("Please publish the agent first");
			return;
		}
		try {
			await navigator.clipboard.writeText(text);
			toast.success(`${label} to clipboard`);
		} catch (e) {
			console.log(e);
			toast.error("Copy failed — please copy manually");
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			aria-labelledby="agent-created-title"
			aria-describedby="agent-created-description"
		>
			<DialogContent sx={{ py: 4, px: { xs: 3, sm: 6 } }}>
				<Box textAlign="center" mb={3}>
					<Box
						sx={{
							width: 48,
							height: 48,
							borderRadius: "10px",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							bgcolor: "transparent",
						}}
					>
						<RocketLaunchIcon sx={{ fontSize: 36, color: "primary.main" }} />
					</Box>

					<Typography id="agent-created-title" variant="h6" sx={{ mt: 1, fontWeight: 600 }}>
						Your AI agent is up and running!
					</Typography>

					<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
						Many teams save hours and costs with automation. <br />
						We can’t wait to see how yours performs!
					</Typography>

					<Box mt={3} display="flex" justifyContent="center" gap={2} flexWrap="wrap">
						<Button
							variant="contained"
							onClick={() => {
								// navigate to list maybe — but do nothing by default
								navigate(pagePaths.aiAgent.list);
							}}
							sx={{
								background: "linear-gradient(90deg, rgba(107,60,255,1) 0%, rgba(102,51,255,1) 100%)",
								px: 3,
								textTransform: "none",
								boxShadow: "0 6px 18px rgba(99,57,255,0.18)",
								"&:hover": { opacity: 0.95 },
							}}
						>
							View My Agents
						</Button>

						<Button variant="outlined" onClick={onClose} sx={{ textTransform: "none" }}>
							Create Another Agent
						</Button>
					</Box>
				</Box>

				<Box textAlign="center" mt={2} mb={2}>
					<Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
						Share Your Agent
					</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
						Add your agent to your website or share it directly. <br />
						Find these options later by clicking the <strong>share/embed</strong> menu on your agent card.
					</Typography>
				</Box>

				<Grid container spacing={2} sx={{ mt: 3 }}>
					<Grid size={{ xs: 12, md: 6 }}>
						<Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
							<Box display="flex" alignItems="center" mb={1}>
								<Typography variant="subtitle1" sx={{ fontWeight: 600, mr: 1 }}>
									Chat Widget
								</Typography>
							</Box>
							<Typography variant="body2" color="text.secondary" mb={2}>
								Embed your agent as a chat widget on any landing page
							</Typography>

							<Box
								component="pre"
								sx={{
									fontFamily: "monospace",
									fontSize: 13,
									p: 2,
									bgcolor: "rgba(99,57,255,0.06)",
									borderRadius: 1,
									overflow: "auto",
									maxHeight: 160,
									whiteSpace: "pre-wrap",
								}}
							>
								{isLoading ? "Loading..." : snippet || "Embed code will appear here after publishing"}
							</Box>

							<Box display="flex" justifyContent="center" mt={2}>
								<Tooltip title="Copy embed code">
									<Button
										startIcon={<ContentCopyIcon />}
										onClick={() => handleCopy(snippet, "Embed code copied")}
										variant="contained"
										sx={{ textTransform: "none" }}
										disabled={!isPublished || !snippet}
									>
										Copy Code
									</Button>
								</Tooltip>
							</Box>
						</Paper>
					</Grid>

					<Grid size={{ xs: 12, md: 6 }}>
						<Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
							<Box display="flex" alignItems="center" mb={1}>
								<Typography variant="subtitle1" sx={{ fontWeight: 600, mr: 1 }}>
									Share Link
								</Typography>
							</Box>

							<Typography variant="body2" color="text.secondary" mb={2}>
								Send a direct link to your agent’s chat
							</Typography>

							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									gap: 1,
									bgcolor: "rgba(0,0,0,0.03)",
									p: 1,
									borderRadius: 1,
									overflow: "hidden",
								}}
							>
								<Box
									component="code"
									sx={{
										fontFamily: "monospace",
										fontSize: 13,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										flex: 1,
									}}
								>
									{isLoading
										? "Loading..."
										: shareLink || "Share link will appear here after publishing"}
								</Box>
								<Tooltip title="Copy share link">
									<IconButton
										aria-label="copy link"
										onClick={() => handleCopy(shareLink, "Share link copied")}
										disabled={!isPublished || !shareLink}
									>
										<ContentCopyIcon />
									</IconButton>
								</Tooltip>
							</Box>

							<Box display="flex" justifyContent="center" mt={2}>
								<Button
									onClick={() => handleCopy(shareLink, "Share link copied")}
									sx={{ textTransform: "none" }}
									variant="outlined"
									disabled={!isPublished || !shareLink}
								>
									Copy Code
								</Button>
							</Box>
						</Paper>
					</Grid>
				</Grid>
			</DialogContent>

			<DialogActions sx={{ px: { xs: 3, sm: 6 }, pb: 3 }}>
				<Button onClick={onClose} sx={{ textTransform: "none" }}>
					Close
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default AgentCreatedModal1;
