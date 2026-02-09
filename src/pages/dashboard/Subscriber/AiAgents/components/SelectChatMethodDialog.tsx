import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent, RadioGroup, FormControlLabel, Radio, Typography } from "@mui/material";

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
	const [value, setValue] = useState(initialValue);

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setValue((event.target as HTMLInputElement).value);
	};

	const handleSubmit = () => {
		if (value) {
			onSubmit(value);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "600px",
					borderRadius: "12px",
					padding: "20px",
				},
			}}
		>
			<DialogTitle sx={{ padding: "0 0 10px 0", fontWeight: 600, fontSize: "20px" }}>
				Select Chat Method
			</DialogTitle>
			<DialogContent sx={{ padding: "0" }}>
				<Typography variant="body2" color="text.secondary" sx={{ marginBottom: "20px" }}>
					Choose how leads will communicate with your inbound qualification agent.
				</Typography>

				<RadioGroup
					value={value}
					onChange={handleChange}
					sx={{ display: "flex", flexDirection: "column", gap: 2 }}
				>
					<div
						className={`border rounded-lg p-4 transition-all cursor-pointer ${
							value === "embedded_chatbot"
								? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
								: "border-gray-200 dark:border-gray-700 hover:border-gray-300"
						}`}
						onClick={() => setValue("embedded_chatbot")}
					>
						<FormControlLabel
							value="embedded_chatbot"
							control={<Radio />}
							label={
								<div>
									<Typography variant="subtitle1" fontWeight={600}>
										Embedded Website Chatbot
									</Typography>
									<Typography variant="caption" color="text.secondary">
										Add a chat widget to your existing website.
									</Typography>
								</div>
							}
							sx={{ width: "100%", margin: 0, alignItems: "flex-start" }}
							componentsProps={{ typography: { width: "100%" } }}
						/>
					</div>

					<div
						className={`border rounded-lg p-4 transition-all cursor-pointer ${
							value === "email_conversation"
								? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
								: "border-gray-200 dark:border-gray-700 hover:border-gray-300"
						}`}
						onClick={() => setValue("email_conversation")}
					>
						<FormControlLabel
							value="email_conversation"
							control={<Radio />}
							label={
								<div>
									<Typography variant="subtitle1" fontWeight={600}>
										Email-based conversations with Gmail
									</Typography>
									<Typography variant="caption" color="text.secondary">
										Connect your Gmail account to handle lead conversations via email.
									</Typography>
								</div>
							}
							sx={{ width: "100%", margin: 0, alignItems: "flex-start" }}
							componentsProps={{ typography: { width: "100%" } }}
						/>
					</div>

					<div
						className={`border rounded-lg p-4 transition-all cursor-pointer ${
							value === "custom_api"
								? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
								: "border-gray-200 dark:border-gray-700 hover:border-gray-300"
						}`}
						onClick={() => setValue("custom_api")}
					>
						<FormControlLabel
							value="custom_api"
							control={<Radio />}
							label={
								<div>
									<Typography variant="subtitle1" fontWeight={600}>
										Request custom API integration
									</Typography>
									<Typography variant="caption" color="text.secondary">
										Need something specific? Let us know what you're building.
									</Typography>
								</div>
							}
							sx={{ width: "100%", margin: 0, alignItems: "flex-start" }}
							componentsProps={{ typography: { width: "100%" } }}
						/>
					</div>
				</RadioGroup>

				<div className="flex justify-end mt-6">
					<button className="site-btn md" onClick={handleSubmit} disabled={!value}>
						Save & Continue
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
