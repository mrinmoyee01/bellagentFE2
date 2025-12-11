import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";

interface ExtraAgentModalProps {
	open: boolean;
	onClose: () => void;
}

export default function AddExtraAgentModal({ open, onClose }: ExtraAgentModalProps) {
	const [qty, setQty] = useState(1);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "12px",
					paddingBottom: "8px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between font-semibold text-[18px]">
				Add an Extra Agent
				<IconButton onClick={onClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent dividers className="space-y-5 text-gray-700">
				<p className="text-sm leading-5 text-gray-600">
					Unlock additional capacity by adding another agent to your workspace. Perfect for growing teams,
					expanded coverage, or scaling up support and operations.
				</p>

				<p className="text-sm leading-5 text-gray-600">
					Because this add-on is custom-priced, our team will reach out to ensure the right configuration for
					your needs.
				</p>

				{/* Quantity Input */}
				<div className="mt-4">
					<label className="text-sm font-medium block mb-1">Quantity</label>
					<input
						type="number"
						min={1}
						value={qty}
						onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
						className="w-full h-11 px-3 border rounded-md bg-white text-gray-800 focus:ring-brand-600 focus:outline-none"
					/>
				</div>
			</DialogContent>

			<DialogActions className="flex items-center justify-end gap-3 px-6 py-4">
				<button
					onClick={onClose}
					className="px-5 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-gray-700"
				>
					Cancel
				</button>

				<button
					className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-md"
					onClick={() => {
						// send contact request
						alert(`Lead submitted for ${qty} extra agents`);
					}}
				>
					Contact Sales
				</button>
			</DialogActions>
		</Dialog>
	);
}
