import React, { useState, useEffect } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Button,
	Typography,
	Select,
	MenuItem,
	FormControl,
	type SelectChangeEvent,
	useTheme,
} from "@mui/material";
import { useCreateAgentQuestionnaireMutation } from "@/store/api/aiAgentApi";

interface SelectChatMethodDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (method: string) => void;
	initialValue?: string;
	agentId: string;
}

export const SelectChatMethodDialog: React.FC<SelectChatMethodDialogProps> = ({
	open,
	onClose,
	onSubmit,
	initialValue = "",
	agentId,
}) => {
	const theme = useTheme();
	const [createAgentQuestionnaire, { isLoading }] = useCreateAgentQuestionnaireMutation();

	// State matching the API payload structure
	const [formData, setFormData] = useState({
		agentId: agentId,
		experienceLocation: "",
		userInteractionDescription: "",
		platformStack: initialValue,
	});

	// Sync local state when open prop or initialValue changes
	useEffect(() => {
		if (open) {
			setFormData((prev) => ({
				...prev,
				agentId,
				platformStack: initialValue,
			}));
		}
	}, [open, initialValue, agentId]);

	const handleChange = (event: SelectChangeEvent) => {
		setFormData((prev) => ({
			...prev,
			platformStack: event.target.value as string,
		}));
	};

	const handleSubmit = async () => {
		if (formData.platformStack) {
			try {
				await createAgentQuestionnaire({
					agentId: formData.agentId,
					experienceLocation: formData.experienceLocation,
					userInteractionDescription: formData.userInteractionDescription,
					platformStack: formData.platformStack,
				}).unwrap();
			} catch (error) {
				console.error("Failed to submit agent questionnaire request:", error);
				// Optional: show error toast, but requirements say "not break existing behavior"
				// toast.error("Failed to submit questionnaire request");
			}

			// Proceed with existing logic regardless of API success/failure (as per "not break existing behavior" implies soft failure shouldn't stop flow?)
			// Or should it block? Requirement says "executed alongside".
			// "The new API call must not break or replace the existing submit behavior."
			// I will await it to ensure it's triggered, but catch error so it doesn't block `onSubmit`.
			onSubmit(formData.platformStack);
		}
	};

	const options = [
		{
			id: "embedded_chatbot",
			title: "Embedded Website Chatbot",
		},
		{
			id: "email_conversation",
			title: "Email-based conversations with Gmail",
		},
		{
			id: "custom_api",
			title: "Request custom API integration",
		},
	];

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "12px",
					padding: "24px",
					maxWidth: "600px",
				},
			}}
		>
			<DialogTitle sx={{ padding: "0 0 8px 0" }}>
				<Typography variant="h6" fontWeight={700} sx={{ fontSize: "1.25rem" }}>
					Select Chat Method
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontSize: "0.95rem" }}>
					Choose how leads will communicate with your inbound qualification agent.
				</Typography>
			</DialogTitle>

			<DialogContent sx={{ padding: "16px 0" }}>
				<FormControl fullWidth sx={{ mt: 1 }}>
					<Select
						displayEmpty
						value={formData.platformStack}
						onChange={handleChange}
						sx={{
							borderRadius: "8px",
							backgroundColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "#fff",
							"& .MuiSelect-select": {
								padding: "12px 14px",
							},
							"& fieldset": {
								borderColor: theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.23)" : "#e0e0e0",
							},
						}}
						renderValue={(selected) => {
							if (!selected) {
								return <Typography color="text.secondary">Select chat method type</Typography>;
							}
							const option = options.find((opt) => opt.id === selected);
							return option ? option.title : selected;
						}}
					>
						{options.map((option) => (
							<MenuItem key={option.id} value={option.id}>
								<Typography fontWeight={500}>{option.title}</Typography>
							</MenuItem>
						))}
					</Select>
				</FormControl>
			</DialogContent>

			<DialogActions sx={{ padding: "16px 0 0 0" }}>
				<Button
					onClick={handleSubmit}
					variant="contained"
					disabled={!formData.platformStack || isLoading}
					sx={{
						borderRadius: "8px",
						padding: "10px 24px",
						textTransform: "none",
						fontWeight: 600,
						backgroundColor: "#6d28d9", // specific purple from image/theme
						"&:hover": {
							backgroundColor: "#5b21b6",
						},
						minWidth: "120px",
					}}
				>
					Select
				</Button>
			</DialogActions>
		</Dialog>
	);
};
