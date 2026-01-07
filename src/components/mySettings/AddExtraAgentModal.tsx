import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useState, useMemo } from "react";
import { X } from "lucide-react";

// interface Pricing {
// 	cadence: string;
// 	currency: string;
// 	pricingText: string;
// 	discountPercent?: number | null;
// }
interface ExtraAgentModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (qty: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
	// pricing: Pricing | null;
}

const PRICE_PER_AGENT = 49; // $27/month per additional agent

export default function AddExtraAgentModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
	// pricing,
}: ExtraAgentModalProps) {
	const [qty, setQty] = useState(1);

	const totalCost = useMemo(() => qty * PRICE_PER_AGENT, [qty]);
	const ENABLE_PURCHASE = import.meta.env.VITE_ENABLE_PURCHASE === "true";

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
			<DialogTitle className="flex items-center justify-between !pb-2">
				<div className="flex items-center gap-3 text-lg">
					<span>Add an Extra Agent</span>
				</div>
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent className="space-y-5 text-gray-700 dark:text-gray-100">
				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200">
					Unlock additional capacity by adding another agent to your Bellagent Studio. Perfect for growing
					teams, expanded coverage, or scaling up support and operations.
				</p>

				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200">
					You will be charged $49 per agent per month.
				</p>

				{/* Quantity + Price */}
				<div className="flex flex-wrap items-center gap-4 mt-2">
					{/* Quantity Input */}
					<div className="w-full sm:flex-1">
						<label className="field-label">Quantity</label>
						<input
							type="number"
							min={1}
							value={qty}
							disabled
							onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
							className="field"
						/>
					</div>

					{/* Price per agent */}
					<div className="w-full sm:w-40">
						<label className="field-label">Price per</label>
						<input disabled value={`$${PRICE_PER_AGENT}/month`} className="field" />
					</div>
				</div>

				{/* Total Cost */}
				<div className="pt-3">
					<p className="font-semibold text-gray-900 dark:text-white">Total Cost</p>
					<p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
						{qty} agent{qty > 1 ? "s" : ""} × ${PRICE_PER_AGENT} each ={" "}
						<span className="font-bold text-gray-800 dark:text-white">${totalCost}/month</span>
					</p>
				</div>
				<div className="flex flex-wrap justify-end gap-3 mt-10">
					<button onClick={onClose} className="site-btn border-btn gray v2">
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
						disabled={!ENABLE_PURCHASE || isPurchasing || isRedirecting}
						className={`site-btn ${
							!ENABLE_PURCHASE || isPurchasing || isRedirecting ? "opacity-50 !cursor-not-allowed" : ""
						}`}
						onClick={() => {
							if (!ENABLE_PURCHASE) return;
							onCheckout(qty);
						}}
					>
						{isPurchasing || isRedirecting ? "Processing..." : "Go to checkout"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
