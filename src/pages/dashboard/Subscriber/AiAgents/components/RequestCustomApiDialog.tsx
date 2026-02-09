import React, { useState } from "react";
import { Dialog, DialogContent, Typography, TextField } from "@mui/material";
import { PlayCircle } from "lucide-react";

interface RequestCustomApiDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (data: any) => void;
	onBack: () => void;
}

export const RequestCustomApiDialog: React.FC<RequestCustomApiDialogProps> = ({ open, onClose, onSubmit, onBack }) => {
	const [formData, setFormData] = useState({
		deploymentLocation: "",
		interactionModel: "",
		techStack: "",
	});

	const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
		setFormData({ ...formData, [field]: event.target.value });
	};

	const handleSubmit = () => {
		onSubmit(formData);
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "12px",
					padding: "20px",
				},
			}}
		>
			<div className="mb-4">
				<Typography variant="h5" fontWeight={600} gutterBottom>
					Request Custom API Integration
				</Typography>
				<Typography variant="body2" color="text.secondary">
					Tell us a bit about the experience you’re looking to build. This helps our team understand your use
					case and recommend the best integration approach. All fields below are optional.
				</Typography>
			</div>

			<DialogContent sx={{ padding: "20px 0" }}>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
					{/* Left Column: Questionnaire */}
					<div>
						<Typography variant="subtitle1" fontWeight={600} sx={{ marginBottom: 2 }}>
							Request Questionnaire
						</Typography>
						<div className="flex flex-col gap-4">
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
									Let us know where this experience will live.
								</label>
								<TextField
									fullWidth
									placeholder="e.g. Company Website, Mobile App, Internal Dashboard"
									value={formData.deploymentLocation}
									onChange={handleChange("deploymentLocation")}
									className="bg-white dark:bg-gray-800"
									size="small"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
									Describe how users should interact with the agent.
								</label>
								<TextField
									fullWidth
									placeholder="e.g. Voice commands for searching products"
									value={formData.interactionModel}
									onChange={handleChange("interactionModel")}
									className="bg-white dark:bg-gray-800"
									size="small"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
									Share the platform or technology stack involved.
								</label>
								<TextField
									fullWidth
									placeholder="e.g. Next.js, Node.js, Python"
									value={formData.techStack}
									onChange={handleChange("techStack")}
									className="bg-white dark:bg-gray-800"
									size="small"
								/>
							</div>
						</div>
					</div>

					{/* Right Column: Video Placeholder */}
					<div>
						<Typography variant="subtitle1" fontWeight={600} sx={{ marginBottom: 2 }}>
							Watch an Example of Custom Integration
						</Typography>
						<div className="w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer">
							{/* Determine if we should show a thumbnail or just a dark background */}
							<div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-all" />
							<PlayCircle className="text-white w-16 h-16 relative z-10 opacity-90 group-hover:opacity-100 transition-all transform group-hover:scale-110" />
						</div>
					</div>
				</div>

				<div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100 dark:border-gray-800">
					<button className="site-btn border-btn gray v2 md" onClick={onBack}>
						Previous Step
					</button>
					<button className="site-btn md" onClick={handleSubmit}>
						Submit Request
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
