import * as React from "react";
import {
	Box,
	Card,
	CardContent,
	CardHeader,
	CircularProgress,
	Divider,
	FormControlLabel,
	Grid,
	Switch,
	Typography,
	type BoxProps,
} from "@mui/material";
import { toast } from "react-toastify";

import SlackConfigDialog from "@/components/settings/SlackConfigDialog";
import { Button } from "@/components/ui/ButtonVariants";
import {
	useGetPreferencesQuery,
	useUpdateSubscriptionMutation,
	useUpsertSlackConfigMutation,
	type NotificationPreferences,
} from "@/store/api/notificationsApi";

type NotificationSettingsPanelProps = {
	containerProps?: BoxProps;
	title?: string;
	hideTitle?: boolean;
	canManage?: boolean;
};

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

const NotificationSettingsPanel = ({
	containerProps,
	title = "Notification Settings",
	hideTitle = false,
	canManage = true,
}: NotificationSettingsPanelProps) => {
	const { data, isLoading, isFetching } = useGetPreferencesQuery();
	const [updateSubscription, { isLoading: savingToggle }] = useUpdateSubscriptionMutation();
	const [upsertSlackConfig, { isLoading: savingSlack }] = useUpsertSlackConfigMutation();

	const [localPrefs, setLocalPrefs] = React.useState<NotificationPreferences | null>(null);

	const [slackOpen, setSlackOpen] = React.useState(false);
	const [slackTab, setSlackTab] = React.useState<0 | 1>(0);
	const [webhookUrl, setWebhookUrl] = React.useState("");
	const [botToken, setBotToken] = React.useState("");
	const [channelId, setChannelId] = React.useState("");

	React.useEffect(() => {
		if (data) {
			setLocalPrefs(data);
			if (data.slack?.webhookUrl) setWebhookUrl(data.slack.webhookUrl);
			if (data.slack?.botToken) setBotToken(data.slack.botToken);
			if (data.slack?.channelId) setChannelId(data.slack.channelId || "");
		}
	}, [data]);

	const busy = isLoading || isFetching || savingToggle || savingSlack;
	const initialLoading = (isLoading || isFetching) && !localPrefs;

	const handleToggle = async (channel: "socket" | "email" | "slack", enabled: boolean) => {
		if (!canManage) {
			return;
		}
		if (channel === "socket") {
			return;
		}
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
			setLocalPrefs((prev) => {
				if (!prev) {
					return prev;
				}

				return {
					...prev,
					slack: channel === "slack" ? { ...prev.slack, enabled } : prev.slack,
					subscriptions: { ...prev.subscriptions, [channel]: { enabled } },
				};
			});
		} catch (error) {
			console.error(error);
		}
	};

	const handleSaveSlack = async () => {
		if (!canManage) {
			return;
		}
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

			setLocalPrefs((prev) => {
				if (!prev) {
					return prev;
				}

				return {
					...prev,
					slack: {
						...prev.slack,
						configured: true,
						enabled: true,
						hasWebhook: usingWebhook,
						hasBotToken: !usingWebhook,
						webhookUrl: usingWebhook ? webhookUrl.trim() : null,
						botToken: usingWebhook ? null : botToken.trim(),
						channelId: usingWebhook ? null : channelId.trim(),
					},
					subscriptions: {
						...prev.subscriptions,
						slack: { enabled: true },
					},
				};
			});

			setSlackOpen(false);
			// toast.success("Slack configured successfully.");
		} catch (error) {
			console.error(error);
		}
	};

	const handleSlackClose = () => {
		if (!busy) {
			setSlackOpen(false);
		}
	};

	if (initialLoading) {
		return (
			<Box {...containerProps}>
				<Box className="flex min-h-[240px] items-center justify-center">
					<CircularProgress />
				</Box>
			</Box>
		);
	}

	return (
		<Box {...containerProps}>
			{!hideTitle && (
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
					<h2 className="text-gray-900 dark:text-white text-lg font-semibold">{title}</h2>
				</div>
			)}

			<div className="pt-8">
				<Grid container spacing={3}>
					<Grid
						size={{ xs: 12, md: 6 }}
						className="dark:[&>.MuiPaper-root]:!bg-none dark:[&>.MuiPaper-root]:!bg-[var(--gray-950)]/50 dark:[&>.MuiPaper-root]:!text-white
					dark:[&>.MuiPaper-root>.MuiDivider-root]:!border-gray-700
					dark:[&_.MuiTypography-root]:!text-white
					dark:[&_.MuiSwitch-track]:!bg-gray-500
										dark:[&_.MuiSwitch-track]:!opacity-100
					"
					>
						<SectionCard
							title="In-app (Socket)"
							subtitle="Receive notifications inside the app in real-time."
						>
							<FormControlLabel
								control={
									<Switch
										checked={!!localPrefs?.subscriptions.socket.enabled}
										onChange={(event) => handleToggle("socket", event.target.checked)}
										disabled
									/>
								}
								label={localPrefs?.subscriptions.socket.enabled ? "Enabled" : "Disabled"}
							/>
						</SectionCard>
					</Grid>

					<Grid
						size={{ xs: 12, md: 6 }}
						className="dark:[&>.MuiPaper-root]:!bg-none dark:[&>.MuiPaper-root]:!bg-[var(--gray-950)]/50 dark:[&>.MuiPaper-root]:!text-white
					dark:[&>.MuiPaper-root>.MuiDivider-root]:!border-gray-700
					dark:[&_.MuiTypography-root]:!text-white
					dark:[&_.MuiSwitch-track]:!bg-gray-500
					dark:[&_.MuiSwitch-track]:!opacity-100
					"
					>
						<SectionCard title="Email" subtitle="Get notifications delivered to your inbox.">
							<FormControlLabel
								control={
									<Switch
										checked={!!localPrefs?.subscriptions.email.enabled}
										onChange={(event) => handleToggle("email", event.target.checked)}
										disabled={busy || !localPrefs || !canManage}
									/>
								}
								label={localPrefs?.subscriptions.email.enabled ? "Enabled" : "Disabled"}
							/>
						</SectionCard>
					</Grid>

					<Grid
						size={12}
						className="dark:[&>.MuiPaper-root]:!bg-none dark:[&>.MuiPaper-root]:!bg-[var(--gray-950)]/50 dark:[&>.MuiPaper-root]:!text-white
					dark:[&>.MuiPaper-root>.MuiDivider-root]:!border-gray-700
					dark:[&_.MuiTypography-root]:!text-white
					"
					>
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

								<div
									className="flex items-center gap-3
									dark:[&_.MuiSwitch-track]:!bg-gray-500
									dark:[&_.MuiSwitch-track]:!opacity-100
								"
								>
									<Button
										onClick={() => canManage && setSlackOpen(true)}
										variant="outline"
										className="whitespace-nowrap"
										disabled={busy || !localPrefs || !canManage}
									>
										{localPrefs?.slack?.configured ? "Edit Config" : "Configure"}
									</Button>

									<FormControlLabel
										control={
											<Switch
												checked={!!localPrefs?.subscriptions.slack.enabled}
												onChange={(event) => handleToggle("slack", event.target.checked)}
												disabled={busy || !localPrefs || !canManage}
											/>
										}
										label={localPrefs?.subscriptions.slack.enabled ? "Enabled" : "Disabled"}
									/>
								</div>
							</div>
						</SectionCard>
					</Grid>
				</Grid>

				<SlackConfigDialog
					open={slackOpen}
					busy={busy}
					slackTab={slackTab}
					onTabChange={(value) => setSlackTab(value)}
					webhookUrl={webhookUrl}
					onWebhookChange={setWebhookUrl}
					botToken={botToken}
					onBotTokenChange={setBotToken}
					channelId={channelId}
					onChannelIdChange={setChannelId}
					onClose={handleSlackClose}
					onSave={handleSaveSlack}
				/>
			</div>
		</Box>
	);
};

export default NotificationSettingsPanel;
