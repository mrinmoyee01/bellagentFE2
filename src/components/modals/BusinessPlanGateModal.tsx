import { Dialog, DialogContent, DialogTitle } from "@mui/material";

interface BusinessPlanGateModalProps {
	open: boolean;
	onClose: () => void;
	onUpgrade: () => void;
	loading?: boolean;
}

const BusinessPlanGateModal = ({ open, onClose, onUpgrade, loading = false }: BusinessPlanGateModalProps) => {
	const ENABLE_PURCHASE = import.meta.env.VITE_ENABLE_PURCHASE === "true";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "780px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="border-b border-b-[#E9EAEB] dark:border-b-gray-600 !py-4">
				<span className="block w-full text-lg leading-[18px] text-center sm:text-left">
					Manage Your Team with a Business Plan
				</span>
				<div className="block w-full text-sm text-gray-600 dark:text-gray-300 font-normal mt-1 text-center sm:text-left">
					Admin access enables the ability to purchase licenses, invite team members, and manage shared
					access.
				</div>
			</DialogTitle>
			<DialogContent>
				<div className="flex flex-wrap justify-center sm:justify-end gap-3 mt-7">
					<button onClick={onClose} className="site-btn border-btn gray">
						Close Window
					</button>

					<button
						onClick={() => {
							if (!ENABLE_PURCHASE) return;
							onUpgrade();
						}}
						disabled={!ENABLE_PURCHASE || loading}
						className={`site-btn ${!ENABLE_PURCHASE ? "opacity-50 !cursor-not-allowed" : ""}`}
					>
						{loading ? "Processing..." : "Upgrade to Business"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default BusinessPlanGateModal;
