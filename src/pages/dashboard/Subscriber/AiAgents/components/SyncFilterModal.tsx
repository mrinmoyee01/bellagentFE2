import React, { useEffect, useMemo, useState } from "react";
import {
	Box,
	Button,
	Card,
	CardActionArea,
	Dialog,
	DialogContent,
	DialogTitle,
	FormControl,
	MenuItem,
	Radio,
	Select,
	Slider,
	Stack,
	Typography,
} from "@mui/material";

type IdealCustomerStatus = "HIGH_ONLY" | "HIGH_PLUS_MEDIUM";

export type SyncFilterValue =
	| { mode: "ALL_ROWS" }
	| { mode: "IDEAL_CUSTOMER_STATUS"; idealCustomerStatus: IdealCustomerStatus }
	| { mode: "SCORE_THRESHOLD"; scoreThreshold: number }
	| {
			mode: "IDEAL_CUSTOMER_STATUS_AND_SCORE";
			idealCustomerStatus: IdealCustomerStatus;
			scoreThreshold: number;
	  };

export type SyncFilterModalProps = {
	open: boolean;
	onClose: () => void;
	onApply: (value: SyncFilterValue) => void;
	initialValue?: SyncFilterValue;
};

const DEFAULT_SCORE = 70;
const PURPLE = "#5B3DF5";

const OptionCard: React.FC<{
	active: boolean;
	onClick: () => void;
	title: string;
	description: React.ReactNode;
	children?: React.ReactNode;
}> = ({ active, onClick, title, description, children }) => {
	return (
		<Card
			variant="outlined"
			sx={{
				borderRadius: 2,
				borderWidth: active ? 2 : 1,
				borderColor: active ? PURPLE : "rgba(17, 24, 39, 0.10)",
				boxShadow: active ? "inset 0 0 0 1px rgba(91, 61, 245, 0.08)" : "none",
				overflow: "hidden",
				backgroundColor: "#fff",
			}}
		>
			<CardActionArea
				onClick={onClick}
				sx={{
					p: 2.25,
					alignItems: "flex-start",
					display: "block",
				}}
			>
				<Stack direction="row" spacing={1.75} alignItems="flex-start">
					<Radio
						checked={active}
						tabIndex={-1}
						sx={{
							mt: "2px",
							p: 0,
							color: "rgba(17, 24, 39, 0.25)",
							"&.Mui-checked": { color: PURPLE },
						}}
					/>
					<Box sx={{ width: "100%" }}>
						<Typography
							sx={{
								fontSize: 18,
								lineHeight: 1.3,
								fontWeight: 700,
								color: "#111827",
							}}
						>
							{title}
						</Typography>

						<Typography
							sx={{
								mt: 0.75,
								fontSize: 18,
								lineHeight: 1.35,
								color: "#6B7280",
							}}
						>
							{description}
						</Typography>

						{children ? <Box sx={{ mt: 1.5 }}>{children}</Box> : null}
					</Box>
				</Stack>
			</CardActionArea>
		</Card>
	);
};

const SyncFilterModal: React.FC<SyncFilterModalProps> = ({ open, onClose, onApply, initialValue }) => {
	const initial = useMemo<SyncFilterValue>(() => initialValue ?? { mode: "ALL_ROWS" }, [initialValue]);

	const [mode, setMode] = useState<SyncFilterValue["mode"]>(initial.mode);
	const [idealCustomerStatus, setIdealCustomerStatus] = useState<IdealCustomerStatus>("HIGH_ONLY");
	const [scoreThreshold, setScoreThreshold] = useState<number>(DEFAULT_SCORE);

	// Reset on open (Cancel should not persist edits)
	useEffect(() => {
		if (!open) return;

		setMode(initial.mode);

		if (initial.mode === "IDEAL_CUSTOMER_STATUS") {
			setIdealCustomerStatus(initial.idealCustomerStatus);
			setScoreThreshold(DEFAULT_SCORE);
		} else if (initial.mode === "SCORE_THRESHOLD") {
			setScoreThreshold(initial.scoreThreshold);
			setIdealCustomerStatus("HIGH_ONLY");
		} else if (initial.mode === "IDEAL_CUSTOMER_STATUS_AND_SCORE") {
			setIdealCustomerStatus(initial.idealCustomerStatus);
			setScoreThreshold(initial.scoreThreshold);
		} else {
			setIdealCustomerStatus("HIGH_ONLY");
			setScoreThreshold(DEFAULT_SCORE);
		}
	}, [open, initial]);

	const valueToApply: SyncFilterValue = useMemo(() => {
		switch (mode) {
			case "ALL_ROWS":
				return { mode: "ALL_ROWS" };
			case "IDEAL_CUSTOMER_STATUS":
				return { mode: "IDEAL_CUSTOMER_STATUS", idealCustomerStatus };
			case "SCORE_THRESHOLD":
				return { mode: "SCORE_THRESHOLD", scoreThreshold };
			case "IDEAL_CUSTOMER_STATUS_AND_SCORE":
				return {
					mode: "IDEAL_CUSTOMER_STATUS_AND_SCORE",
					idealCustomerStatus,
					scoreThreshold,
				};
			default:
				return { mode: "ALL_ROWS" };
		}
	}, [mode, idealCustomerStatus, scoreThreshold]);

	const handleApply = () => {
		onApply(valueToApply);
		// onClose(); // Removed to allow parent to handle transition
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="md"
			PaperProps={{
				sx: {
					borderRadius: 3,
					border: "1px solid rgba(17, 24, 39, 0.12)",
					boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
				},
			}}
		>
			<DialogTitle sx={{ px: 3.5, pt: 3.5, pb: 1.5 }}>
				<Typography
					sx={{
						fontSize: 30,
						lineHeight: 1.2,
						fontWeight: 800,
						color: "#111827",
					}}
				>
					Sync Filter
				</Typography>
				<Typography sx={{ mt: 1, fontSize: 18, color: "#374151" }}>
					Select which rows to push to CRM (on top of any row selection in the grid).
				</Typography>
			</DialogTitle>

			<DialogContent sx={{ px: 3.5, pb: 3 }}>
				<Box
					sx={{
						border: "1px solid rgba(17, 24, 39, 0.10)",
						borderRadius: 2.5,
						p: 2.25,
						backgroundColor: "#fff",
					}}
				>
					<Stack spacing={2}>
						<OptionCard
							active={mode === "ALL_ROWS"}
							onClick={() => setMode("ALL_ROWS")}
							title="All rows"
							description="Sync all rows (recommended defaults applied)"
						/>

						<OptionCard
							active={mode === "IDEAL_CUSTOMER_STATUS"}
							onClick={() => setMode("IDEAL_CUSTOMER_STATUS")}
							title="By Ideal Customer Status"
							description="Sync only High, or High + Medium, based on selection"
						>
							{mode === "IDEAL_CUSTOMER_STATUS" && (
								<FormControl fullWidth>
									<Select
										value={idealCustomerStatus}
										onChange={(e) => setIdealCustomerStatus(e.target.value as IdealCustomerStatus)}
										size="medium"
										sx={{
											height: 48,
											borderRadius: 2,
											fontSize: 18,
											"& .MuiOutlinedInput-notchedOutline": {
												borderColor: "rgba(17, 24, 39, 0.18)",
											},
											"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
												borderColor: "rgba(91, 61, 245, 0.65)",
											},
											"&.Mui-focused": {
												boxShadow: "0 0 0 4px rgba(91, 61, 245, 0.12)",
												borderRadius: 2,
											},
										}}
									>
										<MenuItem value="HIGH_ONLY" sx={{ fontSize: 18 }}>
											High only
										</MenuItem>
										<MenuItem value="HIGH_PLUS_MEDIUM" sx={{ fontSize: 18 }}>
											High + Medium
										</MenuItem>
									</Select>
								</FormControl>
							)}
						</OptionCard>

						<OptionCard
							active={mode === "SCORE_THRESHOLD"}
							onClick={() => setMode("SCORE_THRESHOLD")}
							title="By Score threshold"
							description={<>Sync rows where score ≥ {scoreThreshold}</>}
						>
							{mode === "SCORE_THRESHOLD" && (
								<Stack direction="row" spacing={2} alignItems="center">
									<Slider
										value={scoreThreshold}
										onChange={(_, v) => setScoreThreshold(v as number)}
										min={0}
										max={100}
										sx={{
											"& .MuiSlider-thumb": {
												backgroundColor: PURPLE,
												boxShadow: "0 4px 10px rgba(0,0,0,0.18)",
											},
											"& .MuiSlider-track": { backgroundColor: PURPLE },
											"& .MuiSlider-rail": {
												backgroundColor: "rgba(17, 24, 39, 0.18)",
											},
										}}
									/>
									<Typography sx={{ width: 36, textAlign: "right", fontSize: 18, color: "#6B7280" }}>
										{scoreThreshold}
									</Typography>
								</Stack>
							)}
						</OptionCard>

						<OptionCard
							active={mode === "IDEAL_CUSTOMER_STATUS_AND_SCORE"}
							onClick={() => setMode("IDEAL_CUSTOMER_STATUS_AND_SCORE")}
							title="By Ideal Customer Status + Score"
							description={
								<>Sync only rows with selected Ideal Customer Status and score ≥ {scoreThreshold}</>
							}
						>
							{mode === "IDEAL_CUSTOMER_STATUS_AND_SCORE" && (
								<Stack spacing={1.5}>
									<FormControl fullWidth>
										<Select
											value={idealCustomerStatus}
											onChange={(e) =>
												setIdealCustomerStatus(e.target.value as IdealCustomerStatus)
											}
											size="medium"
											sx={{
												height: 48,
												borderRadius: 2,
												fontSize: 18,
												"& .MuiOutlinedInput-notchedOutline": {
													borderColor: "rgba(17, 24, 39, 0.18)",
												},
												"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
													borderColor: "rgba(91, 61, 245, 0.65)",
												},
												"&.Mui-focused": {
													boxShadow: "0 0 0 4px rgba(91, 61, 245, 0.12)",
													borderRadius: 2,
												},
											}}
										>
											<MenuItem value="HIGH_ONLY" sx={{ fontSize: 18 }}>
												High only
											</MenuItem>
											<MenuItem value="HIGH_PLUS_MEDIUM" sx={{ fontSize: 18 }}>
												High + Medium
											</MenuItem>
										</Select>
									</FormControl>

									<Stack direction="row" spacing={2} alignItems="center">
										<Slider
											value={scoreThreshold}
											onChange={(_, v) => setScoreThreshold(v as number)}
											min={0}
											max={100}
											sx={{
												"& .MuiSlider-thumb": {
													backgroundColor: PURPLE,
													boxShadow: "0 4px 10px rgba(0,0,0,0.18)",
												},
												"& .MuiSlider-track": { backgroundColor: PURPLE },
												"& .MuiSlider-rail": {
													backgroundColor: "rgba(17, 24, 39, 0.18)",
												},
											}}
										/>
										<Typography
											sx={{
												width: 36,
												textAlign: "right",
												fontSize: 18,
												color: "#6B7280",
											}}
										>
											{scoreThreshold}
										</Typography>
									</Stack>
								</Stack>
							)}
						</OptionCard>
					</Stack>
				</Box>

				<Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mt: 3 }}>
					<Button
						onClick={onClose}
						variant="outlined"
						sx={{
							height: 44,
							borderRadius: 2,
							fontSize: 18,
							fontWeight: 700,
							color: "#374151",
							borderColor: "rgba(17, 24, 39, 0.14)",
							boxShadow: "0 2px 0 rgba(0,0,0,0.03)",
							"&:hover": {
								borderColor: "rgba(17, 24, 39, 0.18)",
								backgroundColor: "rgba(17, 24, 39, 0.03)",
							},
						}}
					>
						Cancel
					</Button>

					<Button
						onClick={handleApply}
						variant="contained"
						disableElevation
						sx={{
							height: 44,
							borderRadius: 2,
							fontSize: 18,
							fontWeight: 800,
							backgroundColor: PURPLE,
							boxShadow: "0 10px 18px rgba(91, 61, 245, 0.24)",
							"&:hover": { backgroundColor: PURPLE, filter: "brightness(0.98)" },
						}}
					>
						Apply Filter
					</Button>
				</Stack>
			</DialogContent>
		</Dialog>
	);
};

export default SyncFilterModal;
