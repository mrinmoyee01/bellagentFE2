import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useMemo } from "react";

interface CreditPackModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (packs: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
}

const PRICE_PER_PACK = 72; // $72/month per pack
const CREDITS_PER_PACK = 10000;

export default function CreditPackModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
}: CreditPackModalProps) {
	const [packs, setPacks] = useState(1);

	const totalCost = useMemo(() => packs * PRICE_PER_PACK, [packs]);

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
				Buy a Credit Pack
				<IconButton onClick={onClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent dividers className="space-y-5 text-gray-700">
				<p className="text-sm leading-5 text-gray-600">
					Purchase additional credits to power automations, AI workflows, and usage-based actions. Credits are
					added to your account immediately after purchase.
				</p>

				<p className="text-sm font-medium">
					Each pack includes {CREDITS_PER_PACK.toLocaleString()} credits and can be stacked as needed.
				</p>

				{/* Number of packs */}
				<div className="flex items-center gap-4 mt-2">
					<div className="flex-1">
						<label className="text-sm font-medium block mb-1">Number of additional packs</label>
						<input
							type="number"
							min={1}
							value={packs}
							onChange={(e) => setPacks(Math.max(1, Number(e.target.value)))}
							className="w-full h-11 px-3 border rounded-md bg-white text-gray-800 focus:ring-brand-600 focus:outline-none"
						/>
					</div>

					{/* Price per pack */}
					<div className="w-40">
						<label className="text-sm font-medium block mb-1">Price per</label>
						<input
							disabled
							value={`$${PRICE_PER_PACK}/month`}
							className="w-full h-11 px-3 border rounded-md bg-gray-100 text-gray-500"
						/>
					</div>
				</div>

				{/* Total Cost */}
				<div className="pt-3 border-t">
					<p className="font-semibold text-gray-900">Total Cost</p>
					<p className="text-sm text-gray-700 mt-1">
						{packs} pack{packs > 1 ? "s" : ""} × ${PRICE_PER_PACK} each ={" "}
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

				<button
					disabled={isPurchasing || isRedirecting}
					className={`px-6 py-2 rounded-md text-white transition
                ${isPurchasing ? "bg-gray-400 cursor-not-allowed" : "bg-brand-600 hover:bg-brand-700 cursor-pointer"}`}
					onClick={() => onCheckout(packs)}
				>
					{isPurchasing || isRedirecting ? "Processing..." : "Go to checkout"}
				</button>
			</DialogActions>
		</Dialog>
	);
}
