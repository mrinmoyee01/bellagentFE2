import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import {
	Box,
	Dialog,
	DialogContent,
	DialogTitle,
	Divider,
	Tab,
	Tabs,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	IconButton,
	Tooltip,
	CircularProgress,
} from "@mui/material";
import { Info } from "lucide-react";
import slackGuidePdf from "@/assets/Slack Notification Setup Guide.pdf";

const FIELD_DEFINITIONS = [
	{ field: "status", meaning: "Current state (e.g., Draft, Published)" },
	{ field: "report_url", meaning: "Direct link to the entity in Bellagent" },
	{ field: "title", meaning: "Event title (e.g., [Bellagent] Agent: Created)" },
	{ field: "description", meaning: "Short message describing the event" },
] as const;

const emailSchema = z.object({
	email: z.string().trim().email("Please provide a valid email address."),
});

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

type EmailFormValues = z.infer<typeof emailSchema>;
type SlackFormValues = z.infer<typeof slackConfigSchema>;

export type EmailSetupPayload = {
	type: "email";
	email: string;
};

export type SlackSetupPayload = {
	type: "slack";
	mode: "webhook" | "botToken";
	webhookUrl?: string;
	botToken?: string;
	channelId?: string;
};

export type SlackOrEmailPayload = EmailSetupPayload | SlackSetupPayload;

type SlackOrEmailSetupProps = {
	open: boolean;
	onClose: () => void;
	onSubmit: (data: SlackOrEmailPayload) => Promise<void> | void;
	initialEmail?: string;
	initialSlack?: {
		mode: "webhook" | "botToken";
		webhookUrl?: string;
		botToken?: string;
		channelId?: string;
	};
};

const SlackOrEmailSetup = ({ open, onClose, onSubmit, initialEmail, initialSlack }: SlackOrEmailSetupProps) => {
	const [activeTab, setActiveTab] = useState<"email" | "slack">(initialSlack ? "slack" : "email");
	const [slackTab, setSlackTab] = useState<0 | 1>(initialSlack?.mode === "botToken" ? 1 : 0);
	const [sending, setSending] = useState(false);

	const {
		register: registerEmail,
		handleSubmit: handleEmailSubmit,
		reset: resetEmailForm,
		formState: { errors: emailErrors },
	} = useForm<EmailFormValues>({
		resolver: zodResolver(emailSchema),
		mode: "onSubmit",
		defaultValues: {
			email: initialEmail || "",
		},
	});

	const {
		register: registerSlack,
		handleSubmit: handleSlackSubmit,
		reset: resetSlackForm,
		setValue,
		formState: { errors: slackErrors },
	} = useForm<SlackFormValues>({
		resolver: zodResolver(slackConfigSchema),
		mode: "onSubmit",
		defaultValues: {
			slackTab,
			webhookUrl: initialSlack?.webhookUrl || "",
			botToken: initialSlack?.botToken || "",
			channelId: initialSlack?.channelId || "",
		},
	});

	useEffect(() => {
		registerSlack("slackTab");
	}, [registerSlack]);

	useEffect(() => {
		if (open) {
			resetEmailForm({ email: initialEmail || "" });
			resetSlackForm({
				slackTab: initialSlack?.mode === "botToken" ? 1 : 0,
				webhookUrl: initialSlack?.webhookUrl || "",
				botToken: initialSlack?.botToken || "",
				channelId: initialSlack?.channelId || "",
			});
			setSlackTab(initialSlack?.mode === "botToken" ? 1 : 0);
			setActiveTab(initialSlack ? "slack" : "email");
		}
	}, [open, initialEmail, initialSlack, resetEmailForm, resetSlackForm]);

	useEffect(() => {
		if (!open) return;
		setValue("slackTab", slackTab, { shouldValidate: true });
	}, [open, slackTab, setValue]);

	const handleDialogClose = (event: unknown, reason?: "backdropClick" | "escapeKeyDown") => {
		void event;
		void reason;
		if (sending) return;
		onClose();
	};

	const submitWithLoader = async (payload: SlackOrEmailPayload) => {
		try {
			setSending(true);
			await onSubmit(payload);
		} finally {
			setSending(false);
		}
	};

	const onEmailSubmit: SubmitHandler<EmailFormValues> = async (values) => {
		await submitWithLoader({ type: "email", email: values.email.trim() });
	};

	const onSlackSubmit: SubmitHandler<SlackFormValues> = async (values) => {
		const payload: SlackSetupPayload =
			values.slackTab === 0
				? { type: "slack", mode: "webhook", webhookUrl: values.webhookUrl.trim() }
				: {
						type: "slack",
						mode: "botToken",
						botToken: values.botToken.trim(),
						channelId: values.channelId.trim(),
					};
		await submitWithLoader(payload);
	};

	const handlePrimarySubmit = () => {
		if (activeTab === "email") {
			void handleEmailSubmit(onEmailSubmit)();
		} else {
			void handleSlackSubmit(onSlackSubmit)();
		}
	};

	const handleSlackTabChange = (_: SyntheticEvent, value: number) => {
		const nextValue = (value === 0 ? 0 : 1) as 0 | 1;
		setSlackTab(nextValue);
		setValue("slackTab", nextValue, { shouldValidate: true, shouldDirty: false });
	};

	return (
		<Dialog
			open={open}
			onClose={handleDialogClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pr: 2 }}>
				Configure Email or Slack
				{activeTab === "slack" && (
					<Tooltip title="Need help?">
						<IconButton onClick={() => window.open(slackGuidePdf, "_blank")} size="small">
							<Info size={20} className="text-gray-500 dark:text-gray-400" />
						</IconButton>
					</Tooltip>
				)}
			</DialogTitle>
			<DialogContent>
				<Tabs
					value={activeTab}
					onChange={(_, value) => setActiveTab(value as "email" | "slack")}
					aria-label="Select setup type"
					sx={{ mb: 2 }}
				>
					<Tab label="Email" value="email" disabled={sending} />
					<Tab label="Slack" value="slack" disabled={sending} />
				</Tabs>

				{activeTab === "email" ? (
					<>
						<span>Send agent notifications to an email inbox.</span>
						<div className="mt-4">
							<label htmlFor="" className="field-label">
								Notification Email
							</label>
							<TextField
								// label=" "
								placeholder="name@example.com"
								fullWidth
								disabled={sending}
								error={Boolean(emailErrors.email)}
								helperText={
									emailErrors.email?.message ?? "We'll send agent notifications to this email."
								}
								{...registerEmail("email")}
								className="field"
							/>
						</div>
					</>
				) : (
					<Box
						component="form"
						onSubmit={handleSlackSubmit(onSlackSubmit)}
						id="slack-config-form"
						sx={{ display: "flex", flexDirection: "column", gap: 2 }}
					>
						<Tabs
							value={slackTab}
							onChange={handleSlackTabChange}
							variant="fullWidth"
							aria-label="Slack config mode"
						>
							<Tab label="Incoming Webhook" disabled={sending} />
							<Tab label="Bot Token" disabled={sending} />
						</Tabs>

						{slackTab === 0 ? (
							<>
								<div className="mb-4">
									<label htmlFor="" className="field-label">
										Slack Incoming Webhook URL
									</label>
									<TextField
										// label="Slack Incoming Webhook URL"
										placeholder="https://hooks.slack.com/services/..."
										fullWidth
										disabled={sending}
										error={Boolean(slackErrors.webhookUrl)}
										helperText={
											slackErrors.webhookUrl?.message ?? "Provide a valid Slack webhook URL."
										}
										{...registerSlack("webhookUrl")}
										className="field"
									/>
								</div>
								<div>
									<span>Webhook Payload Set Up Guidance</span>
									<Divider sx={{ mb: 1 }} />
									<Table size="small" aria-label="Slack payload fields" className="mobile-view">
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
														sx={{
															fontWeight: 600,
															textTransform: "capitalize",
															width: 160,
														}}
													>
														{item.field}
													</TableCell>
													<TableCell sx={{ color: "text.secondary" }}>
														{item.meaning}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</>
						) : (
							<>
								<div>
									<label htmlFor="" className="field-label">
										Bot Token
									</label>
									<TextField
										// label="Bot Token"
										placeholder="xoxb-***"
										fullWidth
										disabled={sending}
										error={Boolean(slackErrors.botToken)}
										helperText={slackErrors.botToken?.message ?? "Slack Bot User OAuth Token."}
										{...registerSlack("botToken")}
										className="field"
									/>
								</div>
								<div>
									<label htmlFor="" className="field-label">
										Channel ID
									</label>
									<TextField
										// label="Channel ID"
										placeholder="C0123456789"
										fullWidth
										disabled={sending}
										error={Boolean(slackErrors.channelId)}
										helperText={slackErrors.channelId?.message ?? "Target Slack channel ID."}
										{...registerSlack("channelId")}
										className="field"
									/>
								</div>
							</>
						)}
					</Box>
				)}
				<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end mt-4">
					<button className="site-btn border-btn gray v2 md danger" onClick={onClose} disabled={sending}>
						Cancel
					</button>
					<button
						className="site-btn md min-w-[100px] flex items-center justify-center gap-2"
						onClick={handlePrimarySubmit}
						disabled={sending}
					>
						{sending && <CircularProgress size={16} color="inherit" />}
						{sending ? "Saving..." : "Save"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default SlackOrEmailSetup;
