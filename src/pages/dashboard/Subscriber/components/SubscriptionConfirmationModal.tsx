import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const SubscriptionConfirmationModal = (props: any) => {
	const { confirmModalOpen, handleConfirmModalClose, confirmModalData, handleConfirmAction } = props;
	return (
		<Dialog
			open={confirmModalOpen}
			onClose={handleConfirmModalClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl",
			}}
		>
			<DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
				<div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
					<h2 className="text-xl font-semibold text-gray-900 dark:text-white">{confirmModalData?.title}</h2>
					<IconButton
						onClick={handleConfirmModalClose}
						className="!absolute !top-4 !right-4 !bg-gray-100 hover:!bg-gray-200 dark:!bg-neutral-700 dark:hover:!bg-neutral-600 !text-gray-600 dark:!text-gray-300 !w-8 !h-8"
					>
						<CloseIcon fontSize="small" />
					</IconButton>
				</div>
			</DialogTitle>
			<DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
				<div className="flex items-start gap-4">
					<div
						className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
							confirmModalData?.type === "warning"
								? "bg-orange-100 dark:bg-orange-900/20"
								: confirmModalData?.type === "error"
									? "bg-red-100 dark:bg-red-900/20"
									: "bg-blue-100 dark:bg-blue-900/20"
						}`}
					>
						{confirmModalData?.type === "warning" && (
							<svg
								className="w-6 h-6 text-orange-600 dark:text-orange-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
								/>
							</svg>
						)}
						{confirmModalData?.type === "error" && (
							<svg
								className="w-6 h-6 text-red-600 dark:text-red-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						)}
						{confirmModalData?.type === "info" && (
							<svg
								className="w-6 h-6 text-blue-600 dark:text-blue-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						)}
					</div>
					<div className="flex-1">
						<p className="text-gray-700 dark:text-neutral-200 leading-relaxed">
							{confirmModalData?.message}
						</p>
					</div>
				</div>
			</DialogContent>
			<DialogActions className="!p-6 !pt-4 !justify-end !gap-1.5 !bg-white dark:!bg-neutral-800">
				<button
					className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
					onClick={handleConfirmModalClose}
				>
					Cancel
				</button>
				<button
					className={`px-6 py-2 font-medium rounded-lg transition-colors text-white cursor-pointer ${
						confirmModalData?.type === "warning"
							? "bg-brand-600 hover:bg-[var(--brand-500)]"
							: confirmModalData?.type === "error"
								? "bg-red-600 hover:bg-red-700"
								: "bg-blue-600 hover:bg-blue-700"
					}`}
					onClick={handleConfirmAction}
				>
					{confirmModalData?.confirmText || "Confirm"}
				</button>
			</DialogActions>
		</Dialog>
	);
};

export default SubscriptionConfirmationModal;
