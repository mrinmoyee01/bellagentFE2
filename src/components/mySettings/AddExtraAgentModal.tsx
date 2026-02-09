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

interface ExtraAgentModalProps {
	open: boolean;
	onClose: () => void;
	onCheckout: (qty: number) => void;
	isPurchasing: boolean;
	isRedirecting: boolean;
	// pricing: Pricing | null;
}

const PRICE_PER_AGENT = 49; // $27/month per additional agent

const schema = z.object({
	qty: z
		.number({ invalid_type_error: "Please enter a valid number" })
		.int("Must be an integer")
		.min(1, "Please select at least 1 agent")
		.max(150, "You can only add up to 150 agents at a time"),
});

type FormValues = z.infer<typeof schema>;

export default function AddExtraAgentModal({
	open,
	onClose,
	onCheckout,
	isPurchasing,
	isRedirecting,
	// pricing,
}: ExtraAgentModalProps) {
	const {
		register,
		handleSubmit,
		control,
		reset,
		formState: { errors, isValid },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			qty: 1,
		},
		mode: "onChange",
	});

	// Reset form when modal opens
	useEffect(() => {
		if (open) {
			reset({ qty: 1 });
		}
	}, [open, reset]);

	const qtyValue = useWatch({ control, name: "qty" });
	const qty = isNaN(qtyValue) ? 0 : qtyValue; // Handle empty/NaN for display
	const totalCost = (qty || 0) * PRICE_PER_AGENT;

	const ENABLE_PURCHASE = import.meta.env.VITE_ENABLE_PURCHASE === "true" || IS_DEVELOPMENT;

	const onSubmit = (data: FormValues) => {
		if (!ENABLE_PURCHASE) return;
		onCheckout(data.qty);
	};

	const isPacksValid = qty >= 1 && qty <= 150;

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

				<form onSubmit={handleSubmit(onSubmit)}>
					{/* Quantity + Price */}
					<div className="flex flex-col gap-4 mt-2">
						<div className="flex flex-wrap gap-4">
							{/* Quantity Input */}
							<div className="w-full sm:flex-1">
								<label className="field-label">Quantity</label>
								<input
									type="number"
									min={1}
									max={150}
									step={1}
									{...register("qty", { valueAsNumber: true })}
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
									{...register("qty", { valueAsNumber: true })}
									onInput={(e) => {
										if (e.currentTarget.value.length > 3) {
											e.currentTarget.value = e.currentTarget.value.slice(0, 3);
										}
									}}
									className={`field ${errors.qty ? "border-red-500 focus:ring-red-500" : ""}`}
								/>
								{errors.qty && <p className="text-red-500 text-xs mt-1">{errors.qty.message}</p>}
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
							{isPacksValid ? (
								<p className="text-sm text-gray-700 dark:text-gray-200 mt-1">
									{qty || 0} agent{(qty || 0) !== 1 ? "s" : ""} × ${PRICE_PER_AGENT} each ={" "}
									<span className="font-bold text-gray-800 dark:text-white">
										${totalCost.toLocaleString()}/month
									</span>
								</p>
							) : (
								<p className="text-sm text-gray-500 mt-1">
									Enter a valid number of agent (1–150) to see total cost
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
