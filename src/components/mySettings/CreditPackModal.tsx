import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { X } from "lucide-react";

// interface Pricing {
// 	cadence: string;
// 	currency: string;
// 	pricingText: string;
// 	discountPercent?: number | null;
// }

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect } from "react";

import { IS_DEVELOPMENT } from "@/configs/env";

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

const schema = z.object({
	packs: z
		.number({ invalid_type_error: "Please enter a valid number" })
		.int("Must be an integer")
		.min(1, "Please select at least 1 pack")
		.max(25, "You can only purchase up to 25 packs at a time"),
});

type FormValues = z.infer<typeof schema>;

export default function CreditPackModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
	// pricing,
}: CreditPackModalProps) {
	const {
		register,
		handleSubmit,
		control,
		reset,
		formState: { errors, isValid },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			packs: 1,
		},
		mode: "onChange",
	});

	// Reset form when modal opens/closes
	useEffect(() => {
		if (open) {
			reset({ packs: 1 });
		}
	}, [open, reset]);

	const packsValue = useWatch({ control, name: "packs" });
	const packs = isNaN(packsValue) ? 0 : packsValue; // Handle empty/NaN for display calculation
	const totalCost = (packs || 0) * PRICE_PER_PACK;

	const ENABLE_PURCHASE = import.meta.env.VITE_ENABLE_PURCHASE === "true" || IS_DEVELOPMENT;

	const onSubmit = (data: FormValues) => {
		if (!ENABLE_PURCHASE) return;
		onCheckout(data.packs);
	};

	const isPacksValid = packs >= 1 && packs <= 25;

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
				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="flex flex-col gap-4 mt-2">
						<div className="flex flex-wrap gap-4">
							<div className="w-full sm:flex-1">
								<label className="field-label">Number of additional packs</label>
								<input
									type="number"
									min={1}
									max={25}
									step={1}
									{...register("packs", { valueAsNumber: true })}
									onKeyDown={(e) => {
										if (["e", "E", "+", "-", "."].includes(e.key)) {
											e.preventDefault();
										}
									}}
									onPaste={(e) => {
										const paste = e.clipboardData.getData("text");
										if (!/^\d+$/.test(paste)) {
											e.preventDefault();
										}
									}}
									onInput={(e) => {
										if (e.currentTarget.value.length > 2) {
											e.currentTarget.value = e.currentTarget.value.slice(0, 2);
										}
									}}
									className={`field ${errors.packs ? "border-red-500 focus:ring-red-500" : ""}`}
								/>
								{errors.packs && <p className="text-red-500 text-xs mt-1">{errors.packs.message}</p>}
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
							{isPacksValid ? (
								<p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
									{packs || 0} pack{(packs || 0) !== 1 ? "s" : ""} × ${PRICE_PER_PACK} each ={" "}
									<span className="font-bold text-gray-800 dark:text-white">
										${totalCost.toLocaleString()}/month
									</span>
								</p>
							) : (
								<p className="text-sm text-gray-500 mt-1">
									Enter a valid number of packs (1–25) to see total cost
								</p>
							)}
						</div>

						<div className="flex flex-wrap justify-end gap-3 mt-10">
							<button type="button" onClick={onClose} className="site-btn border-btn gray v2">
								Cancel
							</button>

							<button
								type="submit"
								disabled={!ENABLE_PURCHASE || isPurchasing || isRedirecting || !isValid}
								className={`site-btn ${
									!ENABLE_PURCHASE || isPurchasing || isRedirecting || !isValid
										? "opacity-50 !cursor-not-allowed"
										: ""
								}`}
							>
								{isPurchasing || isRedirecting ? "Processing..." : "Go to checkout"}
							</button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
