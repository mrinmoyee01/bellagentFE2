import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useEffect, useState } from "react";

type RestartChatConfirmationModalProps = {
	open: boolean;
	onClose: () => void;
	onConfirm: () => void;
	isLoading: boolean;
};

export const RestartChatConfirmationModal = ({
	open,
	onClose,
	onConfirm,
	isLoading,
}: RestartChatConfirmationModalProps) => {
	const [isActionTriggered, setIsActionTriggered] = useState(false);

	// Reset local state when modal closes
	useEffect(() => {
		if (!open) {
			setIsActionTriggered(false);
		}
	}, [open]);

	const isDisabled = isLoading || isActionTriggered;

	const handleConfirm = () => {
		setIsActionTriggered(true);
		onConfirm();
	};

	return (
		<Dialog
			open={open}
			onClose={() => {
				if (!isDisabled) onClose();
			}}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "480px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2 relative pr-12">
				Do you really want to restart the chat?
			</DialogTitle>
			<DialogContent className="space-y-4">
				<p className="text-gray-600 dark:text-gray-300">
					This process is irreversible. If you proceed, this step's entire conversation will restart from the
					beginning.
				</p>
				<div className="flex justify-end gap-3 pt-4">
					<button
						type="button"
						className="site-btn border-btn gray v2"
						onClick={onClose}
						disabled={isDisabled}
					>
						Cancel
					</button>
					<button type="button" className="site-btn" onClick={handleConfirm} disabled={isDisabled}>
						{isDisabled ? (
							<span className="flex items-center gap-2">
								<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
								Restarting...
							</span>
						) : (
							"Yes, Restart Chat"
						)}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
