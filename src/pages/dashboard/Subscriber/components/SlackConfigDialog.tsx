import type { SyntheticEvent } from "react";
import CloseIcon from "@mui/icons-material/Close";
import {
	Box,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	IconButton,
	Tab,
	Tabs,
	TextField,
	Typography,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
} from "@mui/material";

import { Button } from "@/components/ui/ButtonVariants";

const FIELD_DEFINITIONS = [
	{ field: "status", meaning: "Current state (e.g., Draft, Published)" },
	{ field: "report_url", meaning: "Direct link to the entity in Bellagent" },
	{ field: "title", meaning: "Event title (e.g., [Bellagent] Agent: Created)" },
	{ field: "description", meaning: "Short message describing the event" },
] as const;

type SlackConfigDialogProps = {
	open: boolean;
	busy: boolean;
	slackTab: 0 | 1;
	onTabChange: (value: 0 | 1) => void;
	webhookUrl: string;
	onWebhookChange: (value: string) => void;
	botToken: string;
	onBotTokenChange: (value: string) => void;
	channelId: string;
	onChannelIdChange: (value: string) => void;
	onClose: () => void;
	onSave: () => void;
};

const SlackConfigDialog = ({
	open,
	busy,
	slackTab,
	onTabChange,
	webhookUrl,
	onWebhookChange,
	botToken,
	onBotTokenChange,
	channelId,
	onChannelIdChange,
	onClose,
	onSave,
}: SlackConfigDialogProps) => {
	const handleTabChange = (_: SyntheticEvent, value: number) => {
		onTabChange((value === 0 ? 0 : 1) as 0 | 1);
	};

	const handleDialogClose = (event: unknown, reason?: "backdropClick" | "escapeKeyDown") => {
		void event;
		void reason;

		if (busy) {
			return;
		}

		onClose();
	};

	return (
		<Dialog open={open} onClose={handleDialogClose} fullWidth maxWidth="sm">
			<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<Typography component="span" variant="h6">
					Configure Slack
				</Typography>
				<IconButton onClick={() => !busy && onClose()} disabled={busy}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent dividers>
				<Box sx={{ mb: 2 }}>
					<Typography component="span" variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
						Payload fields
					</Typography>
					<Divider sx={{ mb: 1 }} />
					<Table size="small" aria-label="Slack payload fields">
						<TableHead>
							<TableRow>
								<TableCell sx={{ fontWeight: 600, textTransform: "capitalize" }}>Field</TableCell>
								<TableCell sx={{ fontWeight: 600 }}>Meaning</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{FIELD_DEFINITIONS.map((item) => (
								<TableRow key={item.field}>
									<TableCell sx={{ fontWeight: 600, textTransform: "capitalize", width: 160 }}>
										{item.field}
									</TableCell>
									<TableCell sx={{ color: "text.secondary" }}>{item.meaning}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</Box>
				<Tabs
					value={slackTab}
					onChange={handleTabChange}
					variant="fullWidth"
					aria-label="Slack config mode"
					sx={{ mb: 2 }}
				>
					<Tab label="Incoming Webhook" />
					<Tab label="Bot Token" />
				</Tabs>

				{slackTab === 0 ? (
					<Box sx={{ mt: 1, display: "grid", gap: 2 }}>
						<TextField
							label="Slack Incoming Webhook URL"
							placeholder="https://hooks.slack.com/services/..."
							fullWidth
							value={webhookUrl}
							onChange={(event) => onWebhookChange(event.target.value)}
							helperText="Provide a valid Slack webhook URL."
						/>
					</Box>
				) : (
					<Box sx={{ mt: 1, display: "grid", gap: 2 }}>
						<TextField
							label="Bot Token"
							placeholder="xoxb-***"
							fullWidth
							value={botToken}
							onChange={(event) => onBotTokenChange(event.target.value)}
							helperText="Slack Bot User OAuth Token."
						/>
						<TextField
							label="Channel ID"
							placeholder="C0123456789"
							fullWidth
							value={channelId}
							onChange={(event) => onChannelIdChange(event.target.value)}
							helperText="Target Slack channel ID."
						/>
					</Box>
				)}
			</DialogContent>
			<DialogActions sx={{ p: 2 }}>
				<Button variant="outline" onClick={onClose} disabled={busy}>
					Cancel
				</Button>
				<Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={onSave} disabled={busy}>
					Save & Enable
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default SlackConfigDialog;
