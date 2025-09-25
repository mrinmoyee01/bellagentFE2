import * as React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import {
	Box,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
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
import { X } from "lucide-react";

import { Button } from "@/components/ui/ButtonVariants";

const FIELD_DEFINITIONS = [
	{ field: "status", meaning: "Current state (e.g., Draft, Published)" },
	{ field: "report_url", meaning: "Direct link to the entity in Bellagent" },
	{ field: "title", meaning: "Event title (e.g., [Bellagent] Agent: Created)" },
	{ field: "description", meaning: "Short message describing the event" },
] as const;

const slackConfigSchema = z
	.object({
		slackTab: z.union([z.literal(0), z.literal(1)]),
		webhookUrl: z.string().trim(),
		botToken: z.string().trim(),
		channelId: z.string().trim(),
	})
	.superRefine((data, ctx) => {
		if (data.slackTab === 0) {
			if (!data.webhookUrl) {
				ctx.addIssue({
					path: ["webhookUrl"],
					code: z.ZodIssueCode.custom,
					message: "Please provide a valid Slack Incoming Webhook URL.",
				});
			} else if (!/^https:\/\//i.test(data.webhookUrl)) {
				ctx.addIssue({
					path: ["webhookUrl"],
					code: z.ZodIssueCode.custom,
					message: "Webhook URL must start with https://",
				});
			}
		} else {
			if (!data.botToken) {
				ctx.addIssue({
					path: ["botToken"],
					code: z.ZodIssueCode.custom,
					message: "Slack Bot Token is required.",
				});
			}
			if (!data.channelId) {
				ctx.addIssue({
					path: ["channelId"],
					code: z.ZodIssueCode.custom,
					message: "Slack Channel ID is required.",
				});
			}
		}
	});

type SlackConfigFormValues = z.infer<typeof slackConfigSchema>;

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
	const {
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors },
	} = useForm<SlackConfigFormValues>({
		resolver: zodResolver(slackConfigSchema),
		mode: "onSubmit",
		defaultValues: {
			slackTab,
			webhookUrl,
			botToken,
			channelId,
		},
	});

	React.useEffect(() => {
		register("slackTab");
	}, [register]);

	const wasOpen = React.useRef(false);
	React.useEffect(() => {
		if (open && !wasOpen.current) {
			reset({ slackTab, webhookUrl, botToken, channelId });
			wasOpen.current = true;
		}
	}, [open, reset, slackTab, webhookUrl, botToken, channelId]);

	React.useEffect(() => {
		if (open) {
			setValue("slackTab", slackTab);
		}
	}, [open, slackTab, setValue]);

	const webhookRegistration = register("webhookUrl", {
		onChange: (event) => onWebhookChange(event.target.value),
	});
	const botTokenRegistration = register("botToken", {
		onChange: (event) => onBotTokenChange(event.target.value),
	});
	const channelIdRegistration = register("channelId", {
		onChange: (event) => onChannelIdChange(event.target.value),
	});

	const handleFormSubmit: SubmitHandler<SlackConfigFormValues> = () => {
		onSave();
	};

	const handleTabChange = (_: React.SyntheticEvent, value: number) => {
		const nextValue = (value === 0 ? 0 : 1) as 0 | 1;
		setValue("slackTab", nextValue, { shouldValidate: true, shouldDirty: false });
		onTabChange(nextValue);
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
			<DialogTitle className="flex items-center justify-between">
				<div className="flex items-center gap-3">
					<span>Configure Slack</span>
				</div>
				<button
					onClick={() => !busy && onClose()}
					disabled={busy}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>
			<DialogContent dividers>
				<Box
					component="form"
					onSubmit={handleSubmit(handleFormSubmit)}
					id="slack-config-form"
					sx={{ display: "flex", flexDirection: "column", gap: 2 }}
				>
					<Tabs
						value={slackTab}
						onChange={handleTabChange}
						variant="fullWidth"
						aria-label="Slack config mode"
						sx={{ mb: 2 }}
					>
						<Tab label="Incoming Webhook" disabled={busy} />
						<Tab label="Bot Token" disabled={busy} />
					</Tabs>

					{slackTab === 0 ? (
						<Box sx={{ mt: 1, display: "grid", gap: 2 }}>
							<TextField
								label="Slack Incoming Webhook URL"
								placeholder="https://hooks.slack.com/services/..."
								fullWidth
								disabled={busy}
								error={Boolean(errors.webhookUrl)}
								helperText={errors.webhookUrl?.message ?? "Provide a valid Slack webhook URL."}
								{...webhookRegistration}
							/>
						</Box>
					) : (
						<Box sx={{ mt: 1, display: "grid", gap: 2 }}>
							<TextField
								label="Bot Token"
								placeholder="xoxb-***"
								fullWidth
								disabled={busy}
								error={Boolean(errors.botToken)}
								helperText={errors.botToken?.message ?? "Slack Bot User OAuth Token."}
								{...botTokenRegistration}
							/>
							<TextField
								label="Channel ID"
								placeholder="C0123456789"
								fullWidth
								disabled={busy}
								error={Boolean(errors.channelId)}
								helperText={errors.channelId?.message ?? "Target Slack channel ID."}
								{...channelIdRegistration}
							/>
						</Box>
					)}

					{slackTab === 0 && (
						<Box sx={{ mb: 2 }}>
							<Typography component="span" variant="subtitle2" className="block !mb-3 !font-bold">
								Webhook Payload Set Up Guidance
							</Typography>
							<Divider sx={{ mb: 1 }} />
							<Table size="small" aria-label="Slack payload fields">
								<TableHead>
									<TableRow>
										<TableCell sx={{ fontWeight: 600, textTransform: "capitalize" }}>
											Field
										</TableCell>
										<TableCell sx={{ fontWeight: 600 }}>Meaning</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{FIELD_DEFINITIONS.map((item) => (
										<TableRow key={item.field}>
											<TableCell
												sx={{ fontWeight: 600, textTransform: "capitalize", width: 160 }}
											>
												{item.field}
											</TableCell>
											<TableCell sx={{ color: "text.secondary" }}>{item.meaning}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</Box>
					)}
				</Box>
			</DialogContent>
			<DialogActions sx={{ p: 2 }}>
				<Button variant="outline" onClick={onClose} disabled={busy}>
					Cancel
				</Button>
				<Button
					className="bg-indigo-600 hover:bg-indigo-700 text-white"
					type="submit"
					form="slack-config-form"
					disabled={busy}
				>
					Save & Enable
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default SlackConfigDialog;
