import { Dialog, DialogContent } from "@mui/material";

export default function NoDataFoundDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "500px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent>
				<div className="flex flex-col items-center text-center py-6">
					<span className="inline-flex justify-center items-center bg-[#fff2e6] w-25 h-25 rounded-full mb-5">
						<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
					</span>

					<h2 className="text-[22px] leading-[28px] font-semibold">No data found</h2>

					<span className="mt-1.5">Please upload a file or link with at least one valid row.</span>

					<div className="flex gap-4 items-center justify-center mt-6">
						<button type="button" className="site-btn min-w-[200px]" onClick={onClose}>
							Got it
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
