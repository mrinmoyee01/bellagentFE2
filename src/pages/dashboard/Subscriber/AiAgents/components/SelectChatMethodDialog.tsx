import React, { useState, useEffect, useRef } from "react";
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
	CircularProgress,
} from "@mui/material";

interface SelectChatMethodDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (method: string) => void | Promise<void>;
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
	const [isSubmitting, setIsSubmitting] = useState(false);
	const isMounted = useRef(true);

	useEffect(() => {
		isMounted.current = true;
		return () => {
			isMounted.current = false;
		};
	}, []);

	// Sync local state when open prop or initialValue changes
	useEffect(() => {
		if (open) {
			setSelectedMethod(initialValue);
		}
	}, [open, initialValue]);

	const handleChange = (event: SelectChangeEvent) => {
		setSelectedMethod(event.target.value as string);
	};

	const handleSubmit = async () => {
		if (selectedMethod) {
			try {
				setIsSubmitting(true);
				await onSubmit(selectedMethod);
			} finally {
				if (isMounted.current) {
					setIsSubmitting(false);
				}
			}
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
			<DialogTitle component="div" sx={{ padding: "0 0 8px 0" }}>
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
						value={selectedMethod}
						onChange={handleChange}
						disabled={isSubmitting}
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
					disabled={!selectedMethod || isSubmitting}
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
					{isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Select"}
				</Button>
			</DialogActions>
		</Dialog>
	);
};
