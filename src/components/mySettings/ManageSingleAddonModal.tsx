import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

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
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogTitle className="flex items-center justify-between font-semibold text-lg">
				{title}
				<IconButton onClick={onClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent dividers>
				<p className="text-sm text-gray-700">
					Current quantity: <strong>{addon.quantity}</strong>
				</p>

				<p className="text-sm text-gray-600 mt-2">
					Do you want to cancel this add-on? If canceled, it will no longer renew in the next billing cycle.
				</p>

				<p className="text-xs text-gray-500 mt-3">
					Purchased at: {new Date(addon.purchasedAt).toLocaleString()}
				</p>

				<p className="text-xs text-gray-500">
					Next renewal: {new Date(addon.nextRenewalDate).toLocaleString()}
				</p>
			</DialogContent>

			<DialogActions className="px-6 py-4">
				<button
					onClick={onClose}
					className="px-5 py-2 border rounded-md bg-white hover:bg-gray-50 text-gray-700"
				>
					Close
				</button>

				<button
					disabled={isCancelling}
					className={`px-6 py-2 rounded-md text-white ${
						isCancelling ? "bg-gray-400 cursor-not-allowed" : "bg-error-600 hover:bg-error-700"
					}`}
					onClick={() => onCancel(addon.id)}
				>
					{isCancelling ? "Cancelling…" : "Cancel Add-on"}
				</button>
			</DialogActions>
		</Dialog>
	);
}
