import React, { useState, useEffect } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Button,
	Typography,
	Box,
	Paper,
	useTheme,
	alpha,
} from "@mui/material";
import { MessageSquare, Mail, Code2 } from "lucide-react";

interface SelectChatMethodDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (method: string) => void;
	initialValue?: string;
}

export const SelectChatMethodDialog: React.FC<SelectChatMethodDialogProps> = ({
	open,
	onClose,
	onSubmit,
	initialValue = "",
}) => {
	const theme = useTheme();
	const [selectedMethod, setSelectedMethod] = useState(initialValue);

	// Sync local state when open prop or initialValue changes
	useEffect(() => {
		if (open) {
			setSelectedMethod(initialValue);
		}
	}, [open, initialValue]);

	const handleSelect = (method: string) => {
		setSelectedMethod(method);
	};

	const handleSubmit = () => {
		if (selectedMethod) {
			onSubmit(selectedMethod);
		}
	};

	const options = [
		{
			id: "embedded_chatbot",
			title: "Embedded Website Chatbot",
			description: "Add a chat widget to your existing website.",
			icon: <MessageSquare size={24} />,
		},
		{
			id: "email_conversation",
			title: "Email-based conversations with Gmail",
			description: "Connect your Gmail account to handle lead conversations via email.",
			icon: <Mail size={24} />,
		},
		{
			id: "custom_api",
			title: "Request custom API integration",
			description: "Need something specific? Let us know what you're building.",
			icon: <Code2 size={24} />,
		},
	];

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "16px",
					backgroundImage: "none",
				},
			}}
		>
			<DialogTitle sx={{ pb: 1 }}>
				<Typography variant="h6" fontWeight={700}>
					Select Chat Method
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
					Choose how leads will communicate with your inbound qualification agent.
				</Typography>
			</DialogTitle>

			<DialogContent>
				<Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
					{options.map((option) => {
						const isSelected = selectedMethod === option.id;
						return (
							<Paper
								key={option.id}
								elevation={0}
								onClick={() => handleSelect(option.id)}
								sx={{
									p: 2.5,
									cursor: "pointer",
									border: "2px solid",
									borderRadius: "12px",
									borderColor: isSelected ? "primary.main" : "divider",
									bgcolor: isSelected ? alpha(theme.palette.primary.main, 0.04) : "background.paper",
									transition: "all 0.2s ease-in-out",
									display: "flex",
									alignItems: "flex-start",
									gap: 2,
									"&:hover": {
										borderColor: isSelected ? "primary.main" : "text.secondary",
										transform: "translateY(-1px)",
										boxShadow: theme.shadows[2],
									},
								}}
							>
								<Box
									sx={{
										p: 1,
										borderRadius: "8px",
										bgcolor: isSelected ? alpha(theme.palette.primary.main, 0.1) : "action.hover",
										color: isSelected ? "primary.main" : "text.secondary",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									{option.icon}
								</Box>

								<Box sx={{ flex: 1 }}>
									<Typography
										variant="subtitle1"
										fontWeight={600}
										color={isSelected ? "primary.main" : "text.primary"}
									>
										{option.title}
									</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
										{option.description}
									</Typography>
								</Box>

								<Box
									sx={{
										width: 20,
										height: 20,
										borderRadius: "50%",
										border: "2px solid",
										borderColor: isSelected ? "primary.main" : "divider",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										mt: 0.5,
									}}
								>
									{isSelected && (
										<Box
											sx={{
												width: 10,
												height: 10,
												borderRadius: "50%",
												bgcolor: "primary.main",
											}}
										/>
									)}
								</Box>
							</Paper>
						);
					})}
				</Box>
			</DialogContent>

			<DialogActions sx={{ p: 3, pt: 1 }}>
				<Button onClick={onClose} color="inherit" sx={{ borderRadius: "8px", px: 2 }}>
					Cancel
				</Button>
				<Button
					onClick={handleSubmit}
					variant="contained"
					disabled={!selectedMethod}
					sx={{
						borderRadius: "8px",
						px: 3,
						py: 1,
						textTransform: "none",
						fontWeight: 600,
						boxShadow: "none",
						"&:hover": {
							boxShadow: "none",
							bgcolor: "primary.dark",
						},
					}}
				>
					Save & Continue
				</Button>
			</DialogActions>
		</Dialog>
	);
};
