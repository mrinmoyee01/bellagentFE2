import React, { useEffect } from "react";
import { Dialog, DialogContent, TextField, CircularProgress, DialogTitle } from "@mui/material";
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
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>Request Custom API Integration</DialogTitle>

			<DialogContent>
				<span className="block mb-5 text-gray-600 dark:text-gray-300">
					Tell us a bit about the experience you’re looking to build. This helps our team understand your use
					case and recommend the best integration approach. All fields below are optional.
				</span>
				<form onSubmit={handleSubmit(onFormSubmit)}>
					<div className="flex flex-wrap -mx-2">
						<div className="flex flex-col w-full md:w-1/2 p-2">
							<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] px-5 py-6 min-h-full">
								<h3 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">
									Request Questionnaire
								</h3>
								<div className="flex flex-col gap-4 mt-5">
									<div>
										<label className="field-label">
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
													className="field"
													size="small"
													error={!!errors.experienceLocation}
													helperText={errors.experienceLocation?.message}
												/>
											)}
										/>
									</div>
									<div>
										<label className="field-label">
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
													className="field"
													size="small"
													error={!!errors.userInteractionDescription}
													helperText={errors.userInteractionDescription?.message}
												/>
											)}
										/>
									</div>
									<div>
										<label className="field-label">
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
													className="field"
													size="small"
													error={!!errors.platformStack}
													helperText={errors.platformStack?.message}
												/>
											)}
										/>
									</div>
								</div>
							</div>
						</div>
						<div className="flex flex-col w-full md:w-1/2 p-2">
							<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] px-5 py-6 min-h-full">
								<h3 className="text-gray-900 dark:text-white text-lg md:text-xl font-semibold">
									Watch an Example of Custom Integration
								</h3>
								<div className="w-full aspect-video bg-gray-900 dark:bg-gray-950 border border-[#E9EAEB] dark:border-gray-800 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer mt-5">
									<img
										src="/images/icons/play-icon.svg"
										alt="Play"
										className="w-10 md:w-7 lg:w-10 h-auto relative z-10 transition-all transform group-hover:scale-90"
									/>
								</div>
							</div>
						</div>
					</div>

					<div className="flex justify-end gap-3 mt-3">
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
