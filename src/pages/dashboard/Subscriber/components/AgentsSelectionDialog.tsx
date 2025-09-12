import * as React from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Box,
	Stack,
	Typography,
	Chip,
	IconButton,
	TextField,
	InputAdornment,
	Checkbox,
	Card,
	CardContent,
	CardHeader,
	Avatar,
	Tooltip,
	Button,
	LinearProgress,
	Divider,
	CardActionArea,
} from "@mui/material";
import { Close, Search, CheckCircle, Info, Warning } from "@mui/icons-material";

type AgentsSelectionDialogProps = {
	agentsModalOpen: boolean;
	setAgentsModalOpen: (v: boolean) => void;
	currentAgentsUsed: number;
	isAgentLimitUnlimited: boolean;
	selectedPlanAgentLimit?: number | null;
	overBy: number;
	allAgents: Array<{ id: string; name?: string; avatarUrl?: string }>;
	onToggleKeep: (agentId: string) => void;
	canContinueAgents: boolean;
	handleAgentsConfirm: () => void;
	isSoftDeleting: boolean;
	keepAgentIds: Set<string>;
};

const AgentsSelectionDialog: React.FC<AgentsSelectionDialogProps> = (props) => {
	const {
		agentsModalOpen,
		setAgentsModalOpen,
		currentAgentsUsed,
		isAgentLimitUnlimited,
		selectedPlanAgentLimit,
		overBy,
		allAgents,
		onToggleKeep,
		canContinueAgents,
		handleAgentsConfirm,
		isSoftDeleting,
		keepAgentIds,
	} = props;

	// ------------------------------
	// IMPORTANT: hooks must be called unconditionally (always in same order).
	// So we declare hooks BEFORE any early return.
	// ------------------------------

	// Local UI state
	const [query, setQuery] = React.useState<string>("");

	// Derived values
	const keptCount = React.useMemo(() => keepAgentIds?.size ?? 0, [keepAgentIds]);
	const planLimitLabel = isAgentLimitUnlimited ? "Unlimited" : String(selectedPlanAgentLimit ?? 0);

	const filteredAgents = React.useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return allAgents ?? [];
		return (allAgents ?? []).filter((a: any) => ((a.name || a.id) + "").toLowerCase().includes(q));
	}, [allAgents, query]);

	// Bulk action handlers
	const handleSelectAll = React.useCallback(() => {
		// iterate filtered list and ensure each is kept
		for (const a of filteredAgents) {
			if (!keepAgentIds.has(a.id)) onToggleKeep(a.id);
		}
	}, [filteredAgents, keepAgentIds, onToggleKeep]);

	const handleUnselectAll = React.useCallback(() => {
		// iterate filtered list and ensure each is un-kept
		for (const a of filteredAgents) {
			if (keepAgentIds.has(a.id)) onToggleKeep(a.id);
		}
	}, [filteredAgents, keepAgentIds, onToggleKeep]);

	// If modal is closed, don't mount UI (preserve previous behavior).
	if (!agentsModalOpen) return null;

	return (
		<Dialog
			open={agentsModalOpen}
			onClose={() => setAgentsModalOpen(false)}
			fullWidth
			maxWidth="md"
			PaperProps={{
				sx: {
					borderRadius: 2,
					overflow: "hidden",
				},
			}}
		>
			{/* Subtle loading indicator while applying */}
			{isSoftDeleting && <LinearProgress />}

			<DialogTitle
				sx={{
					py: 1.5,
					pl: 2,
					pr: 1,
					bgcolor: (t) => (t.palette.mode === "dark" ? "neutral.900" : "grey.50"),
					borderBottom: 1,
					borderColor: "divider",
				}}
			>
				<Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
					<Stack direction="row" alignItems="center" gap={1.25}>
						<Typography variant="h6" fontWeight={700}>
							Select AI agents to KEEP
						</Typography>

						<Chip
							size="small"
							icon={<CheckCircle fontSize="small" />}
							label={`Keeping ${keptCount}/${isAgentLimitUnlimited ? currentAgentsUsed : Math.min(currentAgentsUsed, selectedPlanAgentLimit ?? 0)}`}
							color="success"
							variant="outlined"
						/>

						<Chip
							size="small"
							icon={<Info fontSize="small" />}
							label={isAgentLimitUnlimited ? "Plan Limit: Unlimited" : `Plan Limit: ${planLimitLabel}`}
							variant="outlined"
						/>

						{overBy > 0 && (
							<Tooltip title="You must unselect at least this many to meet plan limit">
								<Chip
									size="small"
									icon={<Warning fontSize="small" />}
									label={`Over by ${overBy}`}
									color="warning"
									variant="filled"
								/>
							</Tooltip>
						)}
					</Stack>

					<IconButton onClick={() => setAgentsModalOpen(false)} size="small" aria-label="Close">
						<Close />
					</IconButton>
				</Stack>
			</DialogTitle>

			<DialogContent
				dividers
				sx={{
					p: 0,
				}}
			>
				{/* Context text */}
				<Box sx={{ px: 2, py: 2 }}>
					<Typography variant="body2" color="text.secondary">
						You currently have <b>{currentAgentsUsed}</b> agent{currentAgentsUsed === 1 ? "" : "s"}. The
						selected plan allows {isAgentLimitUnlimited ? <b>unlimited</b> : <b>{planLimitLabel}</b>} agent
						{isAgentLimitUnlimited || (selectedPlanAgentLimit ?? 0) === 1 ? "" : "s"}.
						{overBy > 0 && (
							<>
								{" "}
								You need to <b>unselect at least {overBy}</b> agent{overBy === 1 ? "" : "s"} to
								continue.
							</>
						)}
					</Typography>
				</Box>

				<Divider />

				{/* Toolbar: search + bulk actions */}
				<Box
					sx={{
						px: 2,
						py: 1.5,
						display: "flex",
						gap: 1,
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
					}}
				>
					<TextField
						size="small"
						placeholder="Search agents by name or id"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<Search fontSize="small" />
								</InputAdornment>
							),
						}}
						sx={{ minWidth: 260, flex: { xs: "1 1 100%", sm: "0 1 320px" } }}
					/>

					<Stack direction="row" gap={1} sx={{ ml: "auto" }}>
						<Button variant="outlined" size="small" onClick={handleSelectAll}>
							Select all
						</Button>
						<Button variant="outlined" size="small" onClick={handleUnselectAll}>
							Unselect all
						</Button>
					</Stack>
				</Box>

				<Divider />

				{/* Cards list */}
				<Box sx={{ p: 2, pt: 2 }}>
					<Box
						sx={{
							display: "grid",
							gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
							gap: 1.5,
						}}
					>
						{filteredAgents.map((a: any) => {
							const checked = keepAgentIds.has(a.id);
							const displayName = a.name || a.id;
							const initials =
								(a.name || a.id)
									.split(/\s+/)
									.map((s: any) => s[0]?.toUpperCase())
									.slice(0, 2)
									.join("") || "A";

							return (
								<Card
									key={a.id}
									variant="outlined"
									sx={{
										borderRadius: 2,
										"&:hover": { boxShadow: 2 },
									}}
								>
									{/* Make entire card clickable to toggle selection */}
									<CardActionArea
										onClick={() => onToggleKeep(a.id)}
										sx={{ borderRadius: 2, cursor: "pointer" }}
									>
										<CardHeader
											avatar={
												<Avatar src={a.avatarUrl} alt={displayName}>
													{initials}
												</Avatar>
											}
											action={
												<Checkbox
													checked={checked}
													onChange={() => onToggleKeep(a.id)}
													onClick={(e) => {
														// Prevent bubbling to CardActionArea to avoid double toggle
														e.stopPropagation();
													}}
													color="primary"
													inputProps={{ "aria-label": `Keep ${displayName}` }}
												/>
											}
											title={
												<Typography
													variant="subtitle1"
													fontWeight={600}
													noWrap
													title={displayName}
												>
													{displayName}
												</Typography>
											}
											subheader={
												<Typography
													variant="caption"
													color="text.secondary"
													noWrap
													title={a.id}
												>
													ID: {a.id}
												</Typography>
											}
											sx={{ pb: 0.5 }}
										/>
										<CardContent sx={{ pt: 0.5 }}>
											<Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
												<Chip
													size="small"
													color={checked ? "success" : "default"}
													variant={checked ? "filled" : "outlined"}
													label={checked ? "Kept" : "Not kept"}
												/>
											</Stack>
										</CardContent>
									</CardActionArea>
								</Card>
							);
						})}

						{filteredAgents.length === 0 && (
							<Box
								sx={{
									py: 6,
									textAlign: "center",
									gridColumn: "1 / -1",
								}}
							>
								<Typography variant="body2" color="text.secondary">
									No agents matched your search.
								</Typography>
							</Box>
						)}
					</Box>
				</Box>
			</DialogContent>

			<DialogActions
				sx={{
					p: 2,
					pt: 1.5,
					bgcolor: (t) => (t.palette.mode === "dark" ? "neutral.900" : "background.paper"),
					borderTop: 1,
					borderColor: "divider",
					justifyContent: "space-between",
					flexWrap: "wrap",
					gap: 1,
				}}
			>
				<Stack direction="row" alignItems="center" gap={1} sx={{ mr: "auto" }}>
					<Tooltip
						title={
							isAgentLimitUnlimited
								? "Your plan allows unlimited agents."
								: `You can keep up to ${planLimitLabel} agents.`
						}
					>
						<Chip
							size="small"
							icon={<Info fontSize="small" />}
							label={
								isAgentLimitUnlimited
									? "Unlimited plan"
									: `Plan limit: ${planLimitLabel} • Kept: ${keptCount}`
							}
							variant="outlined"
						/>
					</Tooltip>

					{overBy > 0 && (
						<Tooltip title="Reduce kept agents to proceed">
							<Chip
								size="small"
								color="warning"
								icon={<Warning fontSize="small" />}
								label={`Over by ${overBy}`}
							/>
						</Tooltip>
					)}
				</Stack>

				<Stack direction="row" gap={1}>
					<Button onClick={() => setAgentsModalOpen(false)} disabled={isSoftDeleting}>
						Cancel
					</Button>
					<Button
						variant="contained"
						disabled={!canContinueAgents || isSoftDeleting}
						onClick={handleAgentsConfirm}
					>
						{isSoftDeleting ? "Applying..." : "Soft delete unselected & Continue"}
					</Button>
				</Stack>
			</DialogActions>
		</Dialog>
	);
};

export default AgentsSelectionDialog;
