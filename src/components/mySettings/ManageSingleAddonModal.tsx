import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { X } from "lucide-react";

interface ManageSingleAddonProps {
	open: boolean;
	onClose: () => void;
	addon: any | null;
	onCancel: (id: string) => void;
	isCancelling: boolean;
}

export default function ManageSingleAddonModal({
	open,
	onClose,
	addon,
	onCancel,
	isCancelling,
}: ManageSingleAddonProps) {
	if (!addon) return null;

	// Normalize addon.name → "additional_user_seat"
	const key = addon.name
		?.toLowerCase()
		.trim()
		.replace(/\s+/g, "_") // space → underscore
		.replace(/[^a-z_]/g, ""); // remove unsafe chars

	const title =
		key === "additional_agent" || key === "extra_agent"
			? "Manage Additional Agent Add-on"
			: key === "additional_user_seat"
				? "Manage Additional Team Seats"
				: "Manage Add-on";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "12px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between !pb-2">
				<div className="flex items-center gap-3 text-lg">{title}</div>
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent className="space-y-5 text-gray-700 dark:text-gray-100">
				<p className="text-sm font-semibold">
					Current quantity: <strong>{addon.quantity}</strong>
				</p>

				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200">
					Do you want to cancel this add-on? If canceled, it will no longer renew in the next billing cycle.
				</p>

				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200 font-semibold">
					Purchased at: {new Date(addon.purchasedAt).toLocaleString()}
				</p>

				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200 font-semibold">
					Next renewal: {new Date(addon.nextRenewalDate).toLocaleString()}
				</p>
				<div className="flex flex-wrap justify-end gap-3 mt-10">
					<button onClick={onClose} className="site-btn border-btn gray v2">
						Close
					</button>

					<button
						disabled={isCancelling}
						className={`site-btn ${isCancelling ? "disabled" : ""}`}
						onClick={() => onCancel(addon.id)}
					>
						{isCancelling ? "Cancelling…" : "Cancel Add-on"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
