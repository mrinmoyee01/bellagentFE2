"use client";

import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";

interface AddHelpDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (data: { subject: string; message: string }) => void;
	submitting: boolean;
}

const AddHelpDialog = ({ open, onClose, onSubmit, submitting }: AddHelpDialogProps) => {
	const {
		register,
		handleSubmit,
		formState: { errors },
		watch,
		setValue,
		reset,
	} = useForm<{ subject: string; message: string }>({
		defaultValues: {
			subject: "",
			message: "",
		},
	});

	const [isFormValid, setIsFormValid] = useState(false);

	const subjectValue = watch("subject");
	const messageValue = watch("message");

	useEffect(() => {
		// only valid if those fields are trimmed value
		const subjectTrimmed = subjectValue.trim();
		const messageTrimmed = messageValue.trim();
		const valid = subjectTrimmed.length > 0 && messageTrimmed.length > 0;
		setIsFormValid(valid);
	}, [subjectValue, messageValue]);

	// const handleFormSubmit = (data: { subject: string; message: string }) => {
	// 	// after trim clean the value
	// 	const trimmedData = {
	// 		subject: data.subject.trim(),
	// 		message: data.message.trim(),
	// 	};

	// 	setValue("subject", trimmedData.subject);
	// 	setValue("message", trimmedData.message);

	// 	onSubmit(trimmedData);
	// 	reset();
	// };

	const cleanSubject = (sub: string) => {
		return sub.trim().replace(/\s+/g, " ");
	};

	const cleanMessage = (msg: string) => {
		return msg
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line !== "")
			.map((line) => line.replace(/\s+/g, " "))
			.join("\n");
	};

	const handleFormSubmit = (data: { subject: string; message: string }) => {
		const cleanedSubject = cleanSubject(data.subject);
		const cleanedMessage = cleanMessage(data.message);

		setValue("subject", cleanedSubject);
		setValue("message", cleanedMessage);

		onSubmit({
			subject: cleanedSubject,
			message: cleanedMessage,
		});

		// reset();
	};

	// Reset ONLY when modal is closed
	useEffect(() => {
		if (!open) {
			reset({ subject: "", message: "" });
		}
	}, [open, reset]);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "554px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>How can I help you?</DialogTitle>
			<DialogContent>
				<form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
					{/* <div className="flex flex-col w-full px-4 pt-2 pb-3 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 mb-4">
						<span className="text-gray-600 dark:text-gray-100 text-[14px] leading-[20px] mb-4">
							TO: support@bellagent.ai
						</span>
						<div className="flex items-center">
							<div className="relative min-w-10 h-10">
								<div className="w-full h-full rounded-full overflow-hidden border border-gray-200">
									<img
										src="/images/dummy/user-1.jpg"
										alt="User"
										className="w-full h-full object-cover object-center"
									/>
								</div>
								<span className="w-3.5 h-3.5 bg-success-500 rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]" />
							</div>
							<div className="flex w-full items-start max-w-[calc(100%-40px)]">
								<div className="flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)]">
									<span className="text-gray-900 dark:text-gray-200 text-sm font-semibold truncate">
										Super Admin
									</span>
									<span className="text-gray-600 dark:text-gray-400 text-sm truncate">
										support@bellagent.ai
									</span>
								</div>
							</div>
						</div>
					</div> */}

					{/* Subject Field */}
					<div className="mb-4">
						<label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
							Subject <span className="text-red-500">*</span>
						</label>
						<input
							type="text"
							{...register("subject", {
								required: "Subject is required",
								validate: (v) => v.trim().length > 0 || "Subject cannot be empty or spaces only",
							})}
							placeholder="Enter subject"
							onBlur={(e) => setValue("subject", e.target.value.trim())}
							className="w-full h-11 px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
						{errors.subject && <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>}
					</div>

					{/* Message Field */}
					<div className="mb-4">
						<label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
							Message <span className="text-red-500">*</span>
						</label>
						<textarea
							{...register("message", {
								required: "Message is required",
								validate: (v) => v.trim().length > 0 || "Message cannot be empty or spaces only",
							})}
							placeholder="Leave us a message..."
							onBlur={(e) => setValue("message", e.target.value.trim())}
							className="w-full min-h-[120px] px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
						/>
						{errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
					</div>

					{/* Submit Button */}
					<button
						type="submit"
						className={`w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-md transition cursor-pointer outline-none ${
							(!isFormValid || submitting) && "opacity-50 cursor-not-allowed"
						}`}
						disabled={!isFormValid || submitting}
					>
						{submitting ? "Submitting..." : "Submit"}
					</button>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default AddHelpDialog;
