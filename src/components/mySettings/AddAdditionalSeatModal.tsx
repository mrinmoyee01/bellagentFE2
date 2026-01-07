import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useMemo } from "react";
import { X } from "lucide-react";

// interface Pricing {
// 	cadence: string;
// 	currency: string;
// 	pricingText: string;
// 	discountPercent?: number | null;
// }
interface AdditionalSeatModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (qty: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
	// pricing: Pricing | null;
}

const PRICE_PER_SEAT = 19; // $19 per additional seat

export default function AddAdditionalSeatModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
	// pricing,
}: AdditionalSeatModalProps) {
	// const [qty, setQty] = useState(1);
	const qty = 1;
	const totalCost = useMemo(() => qty * PRICE_PER_SEAT, [qty]);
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
					<span>Add an Additional User Seat</span>
				</div>
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent className="space-y-5 text-gray-700">
				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200">
					Increase your team’s access by adding another user seat. This will allow an additional teammate to
					log in, collaborate, and access all permitted features instantly.
				</p>

				{/* Quantity + Price */}
				<div className="flex flex-wrap items-center gap-4 mt-2">
					{/* Quantity Input */}
					<div className="w-full sm:flex-1">
						<label className="field-label">Number of Additional Seats</label>
						<input
							type="number"
							min={1}
							value={qty}
							disabled
							// onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
							className="field"
						/>
					</div>

					{/* Price per seat */}
					<div className="w-full sm:w-40">
						<label className="field-label">Price per</label>
						<input disabled value={`$${PRICE_PER_SEAT}/month`} className="field" />
					</div>
				</div>

				{/* Total Cost */}
				<div className="pt-3">
					<p className="font-semibold text-gray-900 dark:text-white">Total Cost</p>
					<p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
						{qty} seat{qty > 1 ? "s" : ""} × ${PRICE_PER_SEAT} each ={" "}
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
