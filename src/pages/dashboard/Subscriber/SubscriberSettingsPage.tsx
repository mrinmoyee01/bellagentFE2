import * as React from "react";
import {
	Box,
	Card,
	CardContent,
	CardHeader,
	Divider,
	FormControlLabel,
	Grid,
	IconButton,
	Switch,
	Typography,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	Tab,
	Tabs,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import {
	useGetPreferencesQuery,
	useUpdateSubscriptionMutation,
	useUpsertSlackConfigMutation,
	type NotificationPreferences,
} from "@/store/api/notificationsApi";
import { Button } from "@/components/ui/ButtonVariants"; // if you have, else replace with <button>
import { toast } from "react-toastify";

/** UI helper */
function SectionCard(props: { title: string; subtitle?: string; children: React.ReactNode }) {
	return (
		<Card
			sx={{
				borderRadius: 3,
				boxShadow: "0 8px 30px rgba(0,0,0,0.06)",
				border: "1px solid rgba(99,102,241,0.12)",
				background: "linear-gradient(180deg, #ffffff, #fafaff)",
			}}
		>
			<CardHeader
				title={<Typography variant="h6">{props.title}</Typography>}
				subheader={props.subtitle && <Typography variant="body2">{props.subtitle}</Typography>}
			/>
			<Divider />
			<CardContent>{props.children}</CardContent>
		</Card>
	);
}

const SubscriberSettingsPage = () => {
	const { data, isLoading, isFetching } = useGetPreferencesQuery();
	const [updateSubscription, { isLoading: savingToggle }] = useUpdateSubscriptionMutation();
	const [upsertSlackConfig, { isLoading: savingSlack }] = useUpsertSlackConfigMutation();

	const [localPrefs, setLocalPrefs] = React.useState<NotificationPreferences | null>(null);

	// Slack dialog state
	const [slackOpen, setSlackOpen] = React.useState(false);
	const [slackTab, setSlackTab] = React.useState<0 | 1>(0); // 0=Webhook, 1=Bot
	const [webhookUrl, setWebhookUrl] = React.useState("");
	const [botToken, setBotToken] = React.useState("");
	const [channelId, setChannelId] = React.useState("");

	React.useEffect(() => {
		if (data) {
			setLocalPrefs(data);
			// prefill slack form from secrets if backend ever returns with includeSecrets=true
			if (data.slack?.webhookUrl) setWebhookUrl(data.slack.webhookUrl);
			if (data.slack?.botToken) setBotToken(data.slack.botToken);
			if (data.slack?.channelId) setChannelId(data.slack.channelId || "");
		}
	}, [data]);

	const busy = isLoading || isFetching || savingToggle || savingSlack;

	/** Toggle any channel */
	const handleToggle = async (channel: "socket" | "email" | "slack", enabled: boolean) => {
		// Slack On → must have config first
		if (channel === "slack" && enabled) {
			const configured =
				localPrefs?.slack?.configured || localPrefs?.slack?.hasWebhook || localPrefs?.slack?.hasBotToken;
			if (!configured) {
				setSlackOpen(true);
				return;
			}
		}

		try {
			await updateSubscription({ channel, enabled }).unwrap();
			setLocalPrefs((prev) =>
				prev
					? {
							...prev,
							subscriptions: { ...prev.subscriptions, [channel]: { enabled } },
						}
					: prev
			);
		} catch (e: any) {
			console.error(e);
		}
	};

	/** Save Slack config then enable Slack subscription */
	const handleSaveSlack = async () => {
		// validation: either webhook OR (bot+channel)
		const usingWebhook = slackTab === 0;
		if (usingWebhook) {
			if (!webhookUrl?.trim()) {
				toast.error("Please provide a valid Slack Incoming Webhook URL.");
				return;
			}
		} else {
			if (!botToken?.trim() || !channelId?.trim()) {
				toast.error("Please provide Slack Bot Token and Channel ID.");
				return;
			}
		}

		try {
			if (usingWebhook) {
				await upsertSlackConfig({ enabled: true, webhookUrl: webhookUrl.trim() }).unwrap();
			} else {
				await upsertSlackConfig({
					enabled: true,
					botToken: botToken.trim(),
					channelId: channelId.trim(),
				}).unwrap();
			}
			// now ensure subscription enabled
			await updateSubscription({ channel: "slack", enabled: true }).unwrap();

			// update local UI state
			setLocalPrefs((prev) =>
				prev
					? {
							...prev,
							subscriptions: { ...prev.subscriptions, slack: { enabled: true } },
							slack: {
								...prev.slack,
								configured: true,
								enabled: true,
								hasWebhook: usingWebhook ? true : prev.slack.hasWebhook,
								hasBotToken: usingWebhook ? prev.slack.hasBotToken : true,
								channelId: usingWebhook ? prev.slack.channelId : channelId.trim(),
							},
						}
					: prev
			);

			setSlackOpen(false);
			toast.success("Slack configured successfully.");
		} catch (e: any) {
			console.error(e);
		}
	};

	return (
		<Box className="p-6 md:p-8 max-w-5xl mx-auto">
			<Typography variant="h5" className="font-semibold mb-6">
				Notification Settings
			</Typography>

			<Grid container spacing={3}>
				<Grid size={{ xs: 12, md: 6 }}>
					<SectionCard title="In-app (Socket)" subtitle="Receive notifications inside the app in real-time.">
						<FormControlLabel
							control={
								<Switch
									checked={!!localPrefs?.subscriptions.socket.enabled}
									onChange={(e) => handleToggle("socket", e.target.checked)}
									disabled={busy || !localPrefs}
								/>
							}
							label={localPrefs?.subscriptions.socket.enabled ? "Enabled" : "Disabled"}
						/>
					</SectionCard>
				</Grid>

				<Grid size={{ xs: 12, md: 6 }}>
					<SectionCard title="Email" subtitle="Get notifications delivered to your inbox.">
						<FormControlLabel
							control={
								<Switch
									checked={!!localPrefs?.subscriptions.email.enabled}
									onChange={(e) => handleToggle("email", e.target.checked)}
									disabled={busy || !localPrefs}
								/>
							}
							label={localPrefs?.subscriptions.email.enabled ? "Enabled" : "Disabled"}
						/>
					</SectionCard>
				</Grid>

				<Grid size={12}>
					<SectionCard
						title="Slack"
						subtitle="Enable Slack alerts via either Incoming Webhook or a Bot Token."
					>
						<div className="flex items-center justify-between gap-4">
							<div className="flex-1">
								<Typography variant="body2" className="text-gray-600">
									{localPrefs?.slack?.configured
										? localPrefs?.slack?.hasWebhook
											? "Configured via Webhook URL."
											: "Configured via Bot Token."
										: "Not configured yet."}
									{localPrefs?.slack?.channelId ? ` Channel: ${localPrefs.slack.channelId}` : ""}
								</Typography>
							</div>

							<div className="flex items-center gap-3">
								<Button
									onClick={() => setSlackOpen(true)}
									variant="outline"
									className="whitespace-nowrap"
									disabled={busy}
								>
									{localPrefs?.slack?.configured ? "Edit Config" : "Configure"}
								</Button>

								<FormControlLabel
									control={
										<Switch
											checked={!!localPrefs?.subscriptions.slack.enabled}
											onChange={(e) => handleToggle("slack", e.target.checked)}
											disabled={busy || !localPrefs}
										/>
									}
									label={localPrefs?.subscriptions.slack.enabled ? "Enabled" : "Disabled"}
								/>
							</div>
						</div>
					</SectionCard>
				</Grid>
			</Grid>

			{/* Slack Config Dialog */}
			<Dialog open={slackOpen} onClose={() => !busy && setSlackOpen(false)} fullWidth maxWidth="sm">
				<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<Typography variant="h6">Configure Slack</Typography>
					<IconButton onClick={() => !busy && setSlackOpen(false)}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
				<DialogContent dividers>
					<Tabs
						value={slackTab}
						onChange={(_, v) => setSlackTab(v)}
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
								onChange={(e) => setWebhookUrl(e.target.value)}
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
								onChange={(e) => setBotToken(e.target.value)}
								helperText="Slack Bot User OAuth Token."
							/>
							<TextField
								label="Channel ID"
								placeholder="C0123456789"
								fullWidth
								value={channelId}
								onChange={(e) => setChannelId(e.target.value)}
								helperText="Target Slack channel ID."
							/>
						</Box>
					)}
				</DialogContent>
				<DialogActions sx={{ p: 2 }}>
					<Button variant="outline" onClick={() => setSlackOpen(false)} disabled={busy}>
						Cancel
					</Button>
					<Button
						className="bg-indigo-600 hover:bg-indigo-700 text-white"
						onClick={handleSaveSlack}
						disabled={busy}
					>
						Save & Enable
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default SubscriberSettingsPage;
