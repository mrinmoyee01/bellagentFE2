import React, { useState, useEffect, useRef } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	Select,
	MenuItem,
	FormControl,
	type SelectChangeEvent,
	CircularProgress,
} from "@mui/material";
import { IS_PRODUCTION } from "@/configs/env";

interface SelectChatMethodDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (method: string) => void | Promise<void>;
	initialValue?: string;
	isLoading?: boolean;
}

export const SelectChatMethodDialog: React.FC<SelectChatMethodDialogProps> = ({
	open,
	onClose,
	onSubmit,
	initialValue = "",
	isLoading = false,
}) => {
	const [selectedMethod, setSelectedMethod] = useState(initialValue);
	const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);
	const isMounted = useRef(true);

	const isSubmitting = isLoading || isSubmittingLocal;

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
				setIsSubmittingLocal(true);
				await onSubmit(selectedMethod);
			} finally {
				if (isMounted.current) {
					setIsSubmittingLocal(false);
				}
			}
		}
	};

	const options = [
		{
			id: "embedded_chatbot",
			title: "Embedded Chatbot",
		},
		{
			id: "email_conversation",
			title: "Email Automation",
		},
		{
			id: "custom_api",
			title: "Custom Request",
		},
	].filter((option) => {
		if (IS_PRODUCTION && option.id === "email_conversation") {
			return false;
		}
		return true;
	});

	return (
		<Dialog
			open={open}
			onClose={() => {
				if (isSubmitting) return;
				onClose();
			}}
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>Select Support Channel</DialogTitle>

			<DialogContent>
				<span className="block mb-5 text-gray-600 dark:text-gray-300">
					Choose how leads will communicate with your inbound qualification agent.
				</span>
				<FormControl className="w-full !mb-4">
					<Select
						displayEmpty
						value={selectedMethod}
						onChange={handleChange}
						disabled={isSubmitting}
						className="field"
						renderValue={(selected) => {
							if (!selected) {
								return <>Select method</>;
							}
							const option = options.find((opt) => opt.id === selected);
							return option ? option.title : selected;
						}}
					>
						{options.map((option) => (
							<MenuItem key={option.id} value={option.id}>
								{option.title}
							</MenuItem>
						))}
					</Select>
				</FormControl>
				<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
					<button onClick={handleSubmit} disabled={!selectedMethod || isSubmitting} className="site-btn md">
						{isSubmitting ? <CircularProgress size={24} color="inherit" /> : "Select"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
