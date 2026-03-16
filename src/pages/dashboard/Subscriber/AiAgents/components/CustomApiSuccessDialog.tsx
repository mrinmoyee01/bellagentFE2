import React from "react";
import { Dialog, DialogContent } from "@mui/material";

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
					width: "100%",
					maxWidth: "598px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent>
				<div className="text-center py-4">
					<img
						src="/images/icons/check-circle-purple.svg"
						alt="Success"
						className="mx-auto w-9.5 h-9.5 mb-4"
					/>
					<h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
						Request Sent Successfully
					</h2>
					<p className="text-gray-600 dark:text-gray-300">
						Once our team has reviewed your request, usually same within hours, we will be in-touch within
						24 business hours to execute your request, and share next steps.
					</p>
					<div className="inline-flex flex-wrap justify-center items-center gap-x-8 gap-y-4 mt-6">
						<button className="site-btn md w-full sm:w-auto" onClick={onContinue}>
							Track Your Request
						</button>
						{/* <button className="site-btn md border-btn gray v2 w-full sm:w-auto">View Message Sent</button> */}
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
