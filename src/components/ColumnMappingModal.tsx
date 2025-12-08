import { Dialog, DialogTitle, DialogContent } from "@mui/material";

export default function ColumnMappingModal({
	open,
	onClose,
	tableData,
}: {
	open: boolean;
	onClose: () => void;
	tableData: any[][]; // LeadData[][]
}) {
	// No data → friendly fallback
	if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
		return (
			<Dialog open={open} onClose={onClose}>
				<DialogTitle>No Data Found</DialogTitle>
				<DialogContent>Please load data first.</DialogContent>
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
			<DialogTitle className="!text-left">Manual Entry</DialogTitle>

			<DialogContent>
				<div className="overflow-auto site-table-c">
					<table className="site-table">
						<thead>
							<tr>
								{tableData[0].map((col: any, idx: number) => (
									<th key={idx}>{col.label}</th>
								))}
							</tr>
						</thead>

						<tbody>
							{tableData.slice(0, 10).map((row, rowIndex) => (
								<tr key={rowIndex}>
									{row.map((cell: any, colIndex: number) => (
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
				<div className="flex gap-4 items-center justify-end mt-4">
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
