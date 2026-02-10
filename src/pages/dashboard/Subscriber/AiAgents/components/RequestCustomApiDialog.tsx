import React, { useEffect } from "react";
import { Dialog, DialogContent, Typography, TextField, CircularProgress } from "@mui/material";
import { PlayCircle } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateAgentQuestionnaireMutation } from "@/store/api/aiAgentApi";

const formSchema = z.object({
	experienceLocation: z.string().trim().min(1, "Deployment location is required"),
	userInteractionDescription: z.string().trim().min(1, "Interaction model is required"),
	platformStack: z.string().trim().min(1, "Tech stack is required"),
});

type FormData = z.infer<typeof formSchema>;

interface RequestCustomApiDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (data: FormData) => Promise<void> | void;
	onBack: () => void;
	initialValues?: FormData;
	agentId: string;
}

export const RequestCustomApiDialog: React.FC<RequestCustomApiDialogProps> = ({
	open,
	onClose,
	onSubmit,
	onBack,
	initialValues,
	agentId,
}) => {
	const {
		control,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<FormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			experienceLocation: "",
			userInteractionDescription: "",
			platformStack: "",
		},
	});

	const [createAgentQuestionnaire] = useCreateAgentQuestionnaireMutation();

	useEffect(() => {
		if (open && initialValues) {
			reset(initialValues);
		} else if (open) {
			reset({
				experienceLocation: "",
				userInteractionDescription: "",
				platformStack: "",
			});
		}
	}, [open, initialValues, reset]);

	const onFormSubmit = async (data: FormData) => {
		try {
			await createAgentQuestionnaire({
				agentId,
				experienceLocation: data.experienceLocation,
				userInteractionDescription: data.userInteractionDescription,
				platformStack: data.platformStack,
			}).unwrap();
			await onSubmit(data);
			// toast.success("Request submitted successfully"); // Requirement check: "The new API call must not break or replace the existing submit behavior."
		} catch (error) {
			console.error("Failed to submit agent questionnaire request:", error);
			// toast.error("Failed to submit questionnaire request");
		}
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
				<form onSubmit={handleSubmit(onFormSubmit)}>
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
									<Controller
										name="experienceLocation"
										control={control}
										render={({ field }) => (
											<TextField
												{...field}
												fullWidth
												disabled={isSubmitting}
												placeholder="e.g. Company Website, Mobile App, Internal Dashboard"
												className="bg-white dark:bg-gray-800"
												size="small"
												error={!!errors.experienceLocation}
												helperText={errors.experienceLocation?.message}
											/>
										)}
									/>
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
										Describe how users should interact with the agent.
									</label>
									<Controller
										name="userInteractionDescription"
										control={control}
										render={({ field }) => (
											<TextField
												{...field}
												fullWidth
												disabled={isSubmitting}
												placeholder="e.g. Voice commands for searching products"
												className="bg-white dark:bg-gray-800"
												size="small"
												error={!!errors.userInteractionDescription}
												helperText={errors.userInteractionDescription?.message}
											/>
										)}
									/>
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
										Share the platform or technology stack involved.
									</label>
									<Controller
										name="platformStack"
										control={control}
										render={({ field }) => (
											<TextField
												{...field}
												fullWidth
												disabled={isSubmitting}
												placeholder="e.g. Next.js, Node.js, Python"
												className="bg-white dark:bg-gray-800"
												size="small"
												error={!!errors.platformStack}
												helperText={errors.platformStack?.message}
											/>
										)}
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
						<button
							type="button"
							className="site-btn border-btn gray v2 md"
							onClick={onBack}
							disabled={isSubmitting}
						>
							Previous Step
						</button>
						<button type="submit" className="site-btn md flex items-center gap-2" disabled={isSubmitting}>
							{isSubmitting ? <CircularProgress size={20} color="inherit" /> : "Submit Request"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};
