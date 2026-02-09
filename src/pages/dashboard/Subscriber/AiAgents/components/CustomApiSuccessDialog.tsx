import React from "react";
import { Dialog, Typography, Button } from "@mui/material";

interface CustomApiSuccessDialogProps {
	open: boolean;
	onClose: () => void;
	onContinue: () => void;
}

export const CustomApiSuccessDialog: React.FC<CustomApiSuccessDialogProps> = ({ open, onClose, onContinue }) => {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					borderRadius: "12px",
					padding: "24px",
					maxWidth: "400px",
					textAlign: "center",
					// Minimal dark mode support via sx if not using global theme
					bgcolor: "background.paper",
				},
			}}
		>
			<div className="flex flex-col items-center">
				<div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mb-4 border-2 border-purple-100 dark:bg-purple-900/20 dark:border-purple-800">
					<img
						src="/images/icons/check-circle.svg"
						alt="Success"
						className="w-8 h-8 text-purple-600"
						style={{
							filter: "brightness(0) saturate(100%) invert(31%) sepia(94%) saturate(1354%) hue-rotate(245deg) brightness(89%) contrast(92%)",
						}}
					/>
				</div>
				<Typography variant="h6" fontWeight={700} gutterBottom>
					Request Sent Successfully
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ marginBottom: 3 }}>
					We’ve received your request and our team will be in touch soon. You’re welcome to create a new agent
					and keep building while you wait.
				</Typography>
				<div className="flex gap-3 w-full">
					<Button
						variant="outlined"
						color="inherit"
						fullWidth
						onClick={onClose}
						sx={{
							textTransform: "none",
							fontWeight: 500,
							borderColor: "divider",
							"&:hover": { bgcolor: "action.hover" },
						}}
					>
						Cancel
					</Button>
					<Button
						variant="contained"
						color="primary"
						fullWidth
						onClick={onContinue}
						sx={{
							textTransform: "none",
							fontWeight: 500,
							bgcolor: "#7c3aed", // specific purple
							"&:hover": { bgcolor: "#6d28d9" },
						}}
					>
						Continue
					</Button>
				</div>
			</div>
		</Dialog>
	);
};
