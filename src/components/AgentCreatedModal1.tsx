import React, { useMemo } from "react";
import { Box, Dialog, DialogContent, Tooltip } from "@mui/material";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { useGetAiAgentQuery } from "@/store/api/aiAgentApi"; // adjust path if needed
import { pagePaths } from "@/configs/pagePaths";

type Props = {
	open: boolean;
	onClose: () => void;
	useV2?: boolean;
};

const AgentCreatedModal1: React.FC<Props> = ({ open, onClose, useV2 }) => {
	const { id } = useParams<{ id: string }>();
	const { data: agentInfo, isLoading } = useGetAiAgentQuery(id!, { skip: !id });
	const navigate = useNavigate();

	const EMBED_BASE = typeof window !== "undefined" ? window.location.origin : "";

	const snippet = useMemo(() => {
		if (!agentInfo) return "";
		// escape any user provided fields if needed — simple replace here
		const safeName = (agentInfo.name || "").replace(/"/g, "&quot;");
		const scriptUrl = useV2 ? `${EMBED_BASE}/web-chat-v2.js` : `${EMBED_BASE}/embed.js`;
		const widgetPath = useV2 ? "/web-chat-v2/index.html" : "/chat-bot/index.html";

		return `<script src="${scriptUrl}" data-bot-slug="${agentInfo.id}" data-agent-id="${agentInfo.id}" data-agent-name="${safeName}" data-widget-path="${widgetPath}"></script>`;
	}, [agentInfo, EMBED_BASE, useV2]);

	const shareLink = useMemo(() => {
		if (!agentInfo) return "";
		const widgetPath = useV2 ? "/web-chat-v2/index.html" : "/chat-bot/index.html";
		return `${EMBED_BASE}${widgetPath}?bot=${encodeURIComponent(agentInfo.id)}&page=${encodeURIComponent(EMBED_BASE)}&agentId=${encodeURIComponent(agentInfo.id)}&agentName=${encodeURIComponent(agentInfo.name || "")}`;
	}, [agentInfo, EMBED_BASE, useV2]);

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

	const EMBED_TOOLTIP_CONTENT = (
		<div className="max-w-[320px] text-sm leading-5">
			<p className="font-semibold mb-2">How to embed the chat widget</p>
			<ol className="list-decimal pl-4 space-y-1">
				<li>Copy the embed code from the “Chat Widget” section.</li>
				<li>
					Paste it just before the closing <code>&lt;/body&gt;</code> tag.
				</li>
				<li>Works with HTML, React, Next.js, and other frameworks.</li>
				<li>Reload the page to see the widget.</li>
				<li>Use the share link to test or preview the experience.</li>
			</ol>
		</div>
	);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			// maxWidth="md"
			// fullWidth
			aria-labelledby="agent-created-title"
			aria-describedby="agent-created-description"
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1140px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent className="!pt-10 text-gray-900 dark:text-white">
				<div className="flex flex-col items-center w-[390px] max-w-full mx-auto text-center">
					<RocketLaunchIcon className="!fill-[var(--brand-600)] !w-9 !h-9" />
					<span className="text-[18px] ledaing-[26px] font-semibold mt-8">
						Your AI agent is up and running!{" "}
					</span>
					<span className="text-[16px] leading-[24px] mt-4">
						Many teams save hours and costs with automation. We can’t wait to see how yours performs!
					</span>
					<div className="flex flex-wrap gap-3 mt-4 align-center justify-center">
						<button
							className="site-btn"
							onClick={() => {
								// navigate to list maybe — but do nothing by default
								navigate(pagePaths.aiAgent.list);
							}}
						>
							View My Agents
						</button>
						<button className="site-btn border-btn gray v2" onClick={() => navigate(pagePaths.aiAgent.add)}>
							Create Another Agent
						</button>
					</div>

					<span className="text-[18px] ledaing-[26px] font-semibold mt-10">Share Your Agent</span>
					<span className="text-[16px] leading-[24px] mt-4">
						Add your agent to your website or share it directly. Find these options later by clicking the{" "}
						<strong>share/embed</strong> menu on your agent card.
					</span>
				</div>

				<div className="flex flex-wrap -m-4">
					<div className="flex flex-col w-full sm:w-1/2 p-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-7 min-h-5">
								<img
									src="/images/icons/chat-circle-icon.svg"
									alt=""
									className="h-5 w-auto absolute top-0.5 left-0"
								/>{" "}
								Chat Widget
								<Tooltip arrow placement="right" title={EMBED_TOOLTIP_CONTENT}>
									<button className="icon-btn sm">
										<img src="/images/icons/help-circle.svg" alt="help" className="default !w-4" />
									</button>
								</Tooltip>
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Embed your agent as a chat widget on any landing page
							</span>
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
								className="!text-[#717680] dark:!text-gray-300 bg-[#EDECF8] dark:bg-gray-700 border border-[#D5D7DA4D]/30 rounded-[8px] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] w-full overflow-auto"
							>
								{isLoading ? "Loading..." : snippet || "Embed code will appear here after publishing"}
							</Box>
							<div className="mt-auto w-full">
								<button
									onClick={() => handleCopy(snippet, "Embed code copied")}
									disabled={!isPublished || !snippet}
									className="site-btn gray-fill md w-full mt-4 !rounded-full"
								>
									Copy Code
								</button>
							</div>
						</div>
					</div>

					<div className="flex flex-col w-full sm:w-1/2 p-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-7 min-h-5">
								<img
									src="/images/icons/link-icon-blue.svg"
									alt=""
									className="h-5 w-auto absolute top-0.5 left-0"
								/>{" "}
								Share Link
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Send a direct link to your agent’s chat
							</span>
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
								className="!text-[#717680] dark:!text-gray-300 bg-[#EDECF8] dark:bg-gray-700 border border-[#D5D7DA4D]/30 rounded-[8px] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] w-full overflow-auto"
							>
								{isLoading ? "Loading..." : shareLink || "Share link will appear here after publishing"}
							</Box>
							<div className="mt-auto w-full">
								<button
									onClick={() => handleCopy(shareLink, "Share link copied")}
									disabled={!isPublished || !shareLink}
									className="site-btn gray-fill md w-full mt-4 !rounded-full"
								>
									Copy Code
								</button>
							</div>
						</div>
					</div>
				</div>
			</DialogContent>

			{/* <DialogActions sx={{ px: { xs: 3, sm: 6 }, pb: 3, pt: 3, justifyContent: "center" }}>
				<button onClick={onClose} className="site-btn danger min-w-[140px]">
					Close
				</button>
			</DialogActions> */}
		</Dialog>
	);
};

export default AgentCreatedModal1;
