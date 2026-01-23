import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export interface ExtractedField {
	key: string;
	value: string;
	label: string;
}

interface ColumnMappingModalProps {
	open: boolean;
	onClose: () => void;
	tableData: ExtractedField[][];
}

export default function ColumnMappingModal({ open, onClose, tableData }: ColumnMappingModalProps) {
	// No data → friendly fallback
	if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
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
				{/* <DialogTitle>No Data Found</DialogTitle> */}
				<DialogContent>
					<div className="flex flex-col items-center text-center py-6">
						<span className="inline-flex justify-center items-center bg-[#fff2e6] dark:bg-[#dc6803]/25 w-25 h-25 rounded-full mb-5">
							<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
						</span>
						<h2 className="text-[22px] leading-[28px] font-semibold">No data found</h2>
						<span className="mt-1.5">Please load data first.</span>
						<div className="flex gap-4 items-center justify-center mt-6">
							<button type="button" className="site-btn min-w-[120px] sm:min-w-[200px]" onClick={onClose}>
								Cancel
							</button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				// Disable backdrop click + ESC close
				if (["backdropClick", "escapeKeyDown"].includes(reason)) return;
				onClose();
			}}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left flex justify-between items-center pr-4">
				Preview
				<IconButton
					onClick={onClose}
					aria-label="close"
					sx={{
						color: (theme) => theme.palette.grey[500],
					}}
				>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent>
				<div className="overflow-auto site-table-c">
					<table className="site-table">
						<thead>
							<tr>
								{tableData[0]?.map((col, idx) => (
									<th key={idx} className="min-w-[160px]">
										{col.label}
									</th>
								))}
							</tr>
						</thead>

						<tbody>
							{tableData.slice(0, 10).map((row, rowIndex) => (
								<tr key={rowIndex}>
									{row?.map((cell, colIndex) => (
										<td key={colIndex} className="text-center">
											{cell?.value ?? ""}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Footer Button */}
				<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end mt-4">
					{/* <button className="site-btn border-btn gray v2 md" onClick={onClose}>
						Cancel
					</button> */}
					<button className="site-btn md" onClick={onClose}>
						Next
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
