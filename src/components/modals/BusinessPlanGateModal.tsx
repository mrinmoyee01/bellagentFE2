import { Dialog, DialogContent, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface BusinessPlanGateModalProps {
	open: boolean;
	onClose: () => void;
	onUpgrade: () => void;
	loading?: boolean;
}

const BusinessPlanGateModal = ({ open, onClose, onUpgrade, loading = false }: BusinessPlanGateModalProps) => {
	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogContent>
				<div className="flex justify-between items-start">
					<div>
						<h2 className="text-lg font-semibold">Manage Your Team with a Business Plan</h2>
						<p className="mt-1 text-sm text-gray-600">
							Admin access enables the ability to purchase licenses, invite team members, and manage
							shared access.
						</p>
					</div>

					<IconButton size="small" onClick={onClose}>
						<CloseIcon fontSize="small" />
					</IconButton>
				</div>

				<div className="flex justify-end gap-3 mt-6">
					<Button variant="outlined" onClick={onClose}>
						Close Window
					</Button>

					<Button
						variant="contained"
						onClick={onUpgrade}
						disabled={loading}
						sx={{
							backgroundColor: "#6D28D9",
							"&:hover": { backgroundColor: "#5B21B6" },
						}}
					>
						{loading ? "Processing..." : "Upgrade to Business"}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default BusinessPlanGateModal;
