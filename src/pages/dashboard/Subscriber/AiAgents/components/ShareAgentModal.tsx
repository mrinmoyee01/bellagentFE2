import React from "react";
import { Dialog, DialogTitle, DialogContent, Grid, Box, Typography, Paper, Stack } from "@mui/material";
// import ContentCopyIcon from "@mui/icons-material/ContentCopy";
// import LinkIcon from "@mui/icons-material/Link";
import { toast } from "react-toastify";

import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { MessageCircle, Link2, Copy } from "lucide-react";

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
		<Box
			component="pre"
			sx={{
				fontSize: 14,
				lineHeight: "24px",
				p: 2,
				// bgcolor: "rgba(99,57,255,0.06)",
				overflow: "auto",
				maxHeight: 160,
				whiteSpace: "pre-wrap",
				marginTop: "16px",
				textAlign: "left",
			}}
			className="!text-[#717680] dark:!text-gray-300 bg-[#EDECF8] dark:bg-gray-700 border border-[#D5D7DA4D]/30 rounded-[8px] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] w-full overflow-auto flex-1"
		>
			{code || (isAgentLoading ? "Loading..." : "Agent not available")}
		</Box>
	);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			// maxWidth="lg"
			aria-labelledby="share-agent-title"
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1140px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="flex flex-col" id="share-agent-title-wrapper">
				<span id="share-agent-title">Share Your Agent</span>
				<span className="text-md leading-5 text-gray-600 dark:text-gray-300 font-normal mt-1">
					Add your agent to your website or share it directly.
				</span>
			</DialogTitle>

			<DialogContent dividers>
				<div className="flex flex-wrap -mx-4">
					<div className="flex flex-col w-full sm:w-1/2 px-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-9 min-h-5">
								<img
									src="/images/icons/message-dots-circle.svg"
									alt=""
									className="h-7 w-auto absolute top-0 left-0"
								/>{" "}
								Chat Widget
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Embed your agent as a chat widget on any landing page
							</span>
							<CodeBlock code={chatEmbedCode} ariaLabel="chat-widget-embed-code" />
							<div className="mt-auto w-full">
								<button
									// variant="contained"
									// fullWidth
									onClick={() => copy(chatEmbedCode, "left")}
									// startIcon={<ContentCopyIcon />}
									aria-label="Copy chat widget code"
									className="site-btn w-full mt-5.5"
								>
									<Copy size="16" /> {copiedLeft ? "Copied" : "Copy Code"}
								</button>
							</div>
						</div>
					</div>
					<div className="flex flex-col w-full sm:w-1/2 px-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-9 min-h-5">
								<img
									src="/images/icons/link-icon-2.svg"
									alt=""
									className="h-7 w-auto absolute top-0 left-0"
								/>{" "}
								Share Link
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Send a direct link to your agent’s chat
							</span>
							<CodeBlock code={shareLinkCode} ariaLabel="share-link-code" />
							<div className="mt-auto w-full">
								<button
									// variant="contained"
									// fullWidth
									onClick={() => copy(shareLinkCode, "right")}
									// startIcon={<ContentCopyIcon />}
									aria-label="Copy share link code"
									className="site-btn w-full mt-5.5"
								>
									<Copy size="16" /> {copiedRight ? "Copied" : "Copy Code"}
								</button>
							</div>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default ShareAgentModal;
