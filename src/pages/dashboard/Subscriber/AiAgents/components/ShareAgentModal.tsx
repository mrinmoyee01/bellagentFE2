import React from "react";
import { Dialog, DialogTitle, DialogContent, Grid, Box, Typography, Button, Paper, Stack } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LinkIcon from "@mui/icons-material/Link";
import { toast } from "react-toastify";

import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";

type ShareAgentModalProps = {
	open: boolean;
	onClose: () => void;
	// Accept agentId and let the modal fetch agent details and generate codes
	agentId?: string | null;
};

export const ShareAgentModal: React.FC<ShareAgentModalProps> = ({ open, onClose, agentId = null }) => {
	const [copiedLeft, setCopiedLeft] = React.useState(false);
	const [copiedRight, setCopiedRight] = React.useState(false);

	const { data: agentInfo, isLoading: isAgentLoading } = useGetAiAgentQuery(agentId ?? "", {
		skip: !agentId,
	});

	const EMBED_BASE = typeof window !== "undefined" ? window.location.origin : "";
	const isPublished = !!agentInfo?.isPublished;
	// Logic to detect if V2
	const useV2 = agentInfo?.template?.slug === "template-1-chatbot-v2";
	const isTemplate5 = agentInfo?.template?.slug === "template-5";

	let scriptName = "embed.js";
	let widgetPath = "/chat-bot/index.html";

	if (useV2) {
		scriptName = "web-chat-v2.js";
		widgetPath = "/web-chat-v2/index.html";
	} else if (isTemplate5) {
		scriptName = "support-flow-chat.js";
		widgetPath = "/support-flow-chat/index.html";
	}

	const chatEmbedCode = agentInfo
		? `<script src="${EMBED_BASE}/${scriptName}" data-bot-slug="${
				agentInfo.id
			}" data-agent-id="${agentInfo.id}" data-agent-name="${
				agentInfo.name || ""
			}" data-widget-path="${widgetPath}"></script>`
		: "";

	const shareLinkCode = agentInfo
		? `${EMBED_BASE}${widgetPath}?bot=${encodeURIComponent(
				agentInfo.id
			)}&page=${encodeURIComponent(EMBED_BASE)}&agentId=${encodeURIComponent(
				agentInfo.id
			)}&agentName=${encodeURIComponent(agentInfo.name || "")}`
		: "";

	const copy = async (text: string, which: "left" | "right") => {
		if (!isPublished) {
			toast.warning("Please create/publish the agent to continue");
			return;
		}
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text.trim());
			if (which === "left") {
				setCopiedLeft(true);
				toast.success("Embed code copied!");
				setTimeout(() => setCopiedLeft(false), 2500);
			} else {
				setCopiedRight(true);
				toast.success("Share link copied!");
				setTimeout(() => setCopiedRight(false), 2500);
			}
		} catch (err) {
			console.error("Clipboard write failed", err);
			toast.error("Copy failed — please select and copy manually.");
		}
	};

	const CodeBlock: React.FC<{ code: string; ariaLabel: string }> = ({ code, ariaLabel }) => (
		<Paper
			elevation={0}
			sx={{
				backgroundColor: (t) => t.palette.grey[100],
				borderRadius: 2,
				p: 2,
				fontFamily: "source-code-pro, Menlo, Monaco, monospace",
				fontSize: 13,
				whiteSpace: "pre-wrap",
				overflow: "auto",
				maxHeight: 140,
			}}
			role="region"
			aria-label={ariaLabel}
		>
			{code || (isAgentLoading ? "Loading..." : "Agent not available")}
		</Paper>
	);

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="share-agent-title">
			<DialogTitle id="share-agent-title-wrapper" component="div" sx={{ pb: 0 }}>
				<Box>
					<Typography id="share-agent-title" variant="h6" component="h2" sx={{ lineHeight: 1.1 }}>
						Share Your Agent
					</Typography>
					<Typography variant="body2" component="p" color="text.secondary">
						Add your agent to your website or share it directly.
					</Typography>
				</Box>
			</DialogTitle>

			<DialogContent dividers>
				<Grid container spacing={3}>
					{/* Left card: Chat Widget */}
					<Grid size={{ xs: 12, md: 6 }}>
						<Box
							sx={{
								border: 1,
								borderColor: "grey.200",
								borderRadius: 2,
								p: 3,
								height: "100%",
								display: "flex",
								flexDirection: "column",
								justifyContent: "space-between",
							}}
						>
							<Box>
								<Stack direction="row" spacing={1} alignItems="center" mb={1}>
									<Box
										sx={{
											width: 36,
											height: 36,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											bgcolor: "primary.light",
											borderRadius: "50%",
										}}
									>
										<Typography variant="subtitle2" component="span">
											💬
										</Typography>
									</Box>
									<Typography variant="subtitle1" fontWeight={600}>
										Chat Widget
									</Typography>
								</Stack>
								<Typography variant="body2" color="text.secondary" mb={2} component="p">
									Embed your agent as a chat widget on any landing page
								</Typography>

								<CodeBlock code={chatEmbedCode} ariaLabel="chat-widget-embed-code" />
							</Box>

							<Box mt={2}>
								<Button
									variant="contained"
									fullWidth
									onClick={() => copy(chatEmbedCode, "left")}
									startIcon={<ContentCopyIcon />}
									aria-label="Copy chat widget code"
								>
									{copiedLeft ? "Copied" : "Copy Code"}
								</Button>
							</Box>
						</Box>
					</Grid>

					{/* Right card: Share Link */}
					<Grid size={{ xs: 12, md: 6 }}>
						<Box
							sx={{
								border: 1,
								borderColor: "grey.200",
								borderRadius: 2,
								p: 3,
								height: "100%",
								display: "flex",
								flexDirection: "column",
								justifyContent: "space-between",
							}}
						>
							<Box>
								<Stack direction="row" spacing={1} alignItems="center" mb={1}>
									<Box
										sx={{
											width: 36,
											height: 36,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											bgcolor: "secondary.light",
											borderRadius: "50%",
										}}
									>
										<LinkIcon />
									</Box>
									<Typography variant="subtitle1" fontWeight={600}>
										Share Link
									</Typography>
								</Stack>
								<Typography variant="body2" color="text.secondary" mb={2} component="p">
									Send a direct link to your agent’s chat
								</Typography>

								<CodeBlock code={shareLinkCode} ariaLabel="share-link-code" />
							</Box>

							<Box mt={2}>
								<Button
									variant="contained"
									fullWidth
									onClick={() => copy(shareLinkCode, "right")}
									startIcon={<ContentCopyIcon />}
									aria-label="Copy share link code"
								>
									{copiedRight ? "Copied" : "Copy Code"}
								</Button>
							</Box>
						</Box>
					</Grid>
				</Grid>
			</DialogContent>
		</Dialog>
	);
};

export default ShareAgentModal;
