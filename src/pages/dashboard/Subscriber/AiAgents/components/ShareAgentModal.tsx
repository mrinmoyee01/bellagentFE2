import React from "react";
import { Dialog, DialogTitle, DialogContent, Grid, Box, Typography, Button, Paper, Stack } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LinkIcon from "@mui/icons-material/Link";

type ShareAgentModalProps = {
	open: boolean;
	onClose: () => void;
	chatEmbedCode: string;
	shareLinkCode: string;
};

export const ShareAgentModal: React.FC<ShareAgentModalProps> = ({ open, onClose, chatEmbedCode, shareLinkCode }) => {
	const [copiedLeft, setCopiedLeft] = React.useState(false);
	const [copiedRight, setCopiedRight] = React.useState(false);

	const copy = async (text: string, which: "left" | "right") => {
		try {
			await navigator.clipboard.writeText(text);
			if (which === "left") {
				setCopiedLeft(true);
				setTimeout(() => setCopiedLeft(false), 2500);
			} else {
				setCopiedRight(true);
				setTimeout(() => setCopiedRight(false), 2500);
			}
		} catch (err) {
			console.error("Clipboard write failed", err);
			// graceful fallback: prompt user to copy manually
			// (avoid using document.execCommand unless necessary)
			alert("Copy failed — please select and copy manually.");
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
			{code}
		</Paper>
	);

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="share-agent-title">
			{/* Prevent nested heading tags by making DialogTitle a div and placing the actual <h2> on Typography */}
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
