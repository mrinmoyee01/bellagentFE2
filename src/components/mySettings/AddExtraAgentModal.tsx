import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useMemo } from "react";

interface ExtraAgentModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (qty: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
}

const PRICE_PER_AGENT = 24; // $24/month per additional agent

export default function AddExtraAgentModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
}: ExtraAgentModalProps) {
	const [qty, setQty] = useState(1);

	const totalCost = useMemo(() => qty * PRICE_PER_AGENT, [qty]);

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

				{/* Quantity + Price */}
				<div className="flex items-center gap-4 mt-2">
					{/* Quantity Input */}
					<div className="flex-1">
						<label className="text-sm font-medium block mb-1">Quantity</label>
						<input
							type="number"
							min={1}
							value={qty}
							onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
							className="w-full h-11 px-3 border rounded-md bg-white text-gray-800 focus:ring-brand-600 focus:outline-none"
						/>
					</div>

					{/* Price per agent */}
					<div className="w-40">
						<label className="text-sm font-medium block mb-1">Price per</label>
						<input
							disabled
							value={`$${PRICE_PER_AGENT}/month`}
							className="w-full h-11 px-3 border rounded-md bg-gray-100 text-gray-500"
						/>
					</div>
				</div>

				{/* Total Cost */}
				<div className="pt-3 border-t">
					<p className="font-semibold text-gray-900">Total Cost</p>
					<p className="text-sm text-gray-700 mt-1">
						{qty} agent{qty > 1 ? "s" : ""} × ${PRICE_PER_AGENT} each ={" "}
						<span className="font-bold text-gray-900">${totalCost}/month</span>
					</p>
				</div>
			</DialogContent>

			<DialogActions className="flex items-center justify-end gap-3 px-6 py-4">
				<button
					onClick={onClose}
					className="px-5 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-gray-700"
				>
					Cancel
				</button>

				{/* <button
          className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-md"
          onClick={() => {
            // Contact sales form submission logic (no checkout here)
            alert(`Lead submitted for ${qty} extra agents ($${totalCost}/month)`);
          }}
        >
          Contact Sales
        </button> */}
				<button
					disabled={isPurchasing || isRedirecting}
					className={`px-6 py-2 rounded-md text-white transition
		   ${isPurchasing ? "bg-gray-400 cursor-not-allowed" : "bg-brand-600 hover:bg-brand-700 cursor-pointer"}`}
					onClick={() => onCheckout(qty)}
				>
					{isPurchasing || isRedirecting ? "Processing..." : "Go to checkout"}
				</button>
			</DialogActions>
		</Dialog>
	);
}
