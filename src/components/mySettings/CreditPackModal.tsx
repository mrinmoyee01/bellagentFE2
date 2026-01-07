import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useState, useMemo } from "react";
import { X } from "lucide-react";

// interface Pricing {
// 	cadence: string;
// 	currency: string;
// 	pricingText: string;
// 	discountPercent?: number | null;
// }
interface CreditPackModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (packs: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
	// pricing: Pricing | null;
}

const PRICE_PER_PACK = 99; // $72/month per pack
const CREDITS_PER_PACK = 10000;

export default function CreditPackModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
	// pricing,
}: CreditPackModalProps) {
	const [packs, setPacks] = useState(1);

	const totalCost = useMemo(() => packs * PRICE_PER_PACK, [packs]);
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
					<span>Buy a Credit Pack</span>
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
					Purchase additional credits to power automations, AI workflows, and usage-based actions. Credits are
					added to your account immediately after purchase.
				</p>

				<p className="text-sm font-semibold">
					Each pack includes {CREDITS_PER_PACK.toLocaleString()} credits and can be stacked as needed.
				</p>

				{/* Number of packs */}
				<div className="flex flex-wrap items-center gap-4 mt-2">
					<div className="w-full sm:flex-1">
						<label className="field-label">Number of additional packs</label>
						<input
							type="number"
							min={1}
							value={packs}
							disabled
							onChange={(e) => setPacks(Math.max(1, Number(e.target.value)))}
							className="field"
						/>
					</div>

					{/* Price per pack */}
					<div className="w-full sm:w-40">
						<label className="field-label">Price per</label>
						<input disabled value={`$${PRICE_PER_PACK}/month`} className="field" />
					</div>
				</div>

				{/* Total Cost */}
				<div className="pt-3">
					<p className="font-semibold text-gray-900 dark:text-white">Total Cost</p>
					<p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
						{packs} pack{packs > 1 ? "s" : ""} × ${PRICE_PER_PACK} each ={" "}
						<span className="font-bold text-gray-800 dark:text-white">${totalCost}/month</span>
					</p>
				</div>
				<div className="flex flex-wrap justify-end gap-3 mt-10">
					<button onClick={onClose} className="site-btn border-btn gray v2">
						Cancel
					</button>

					<button
						disabled={!ENABLE_PURCHASE || isPurchasing || isRedirecting}
						className={`site-btn ${
							!ENABLE_PURCHASE || isPurchasing || isRedirecting ? "opacity-50 !cursor-not-allowed" : ""
						}`}
						onClick={() => {
							if (!ENABLE_PURCHASE) return;
							onCheckout(packs);
						}}
					>
						{isPurchasing || isRedirecting ? "Processing..." : "Go to checkout"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
