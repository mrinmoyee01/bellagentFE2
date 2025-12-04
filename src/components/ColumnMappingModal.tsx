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
					maxWidth: "950px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left">Data Preview</DialogTitle>

			<DialogContent>
				<div className="p-2 overflow-x-auto border rounded-lg bg-white">
					<table className="min-w-full border-collapse text-sm">
						<thead>
							<tr className="bg-gray-100">
								{tableData[0].map((col: any, idx: number) => (
									<th
										key={idx}
										className="border-b border-gray-300 py-2 px-3 text-left font-semibold"
									>
										{col.label}
									</th>
								))}
							</tr>
						</thead>

						<tbody>
							{tableData.slice(0, 10).map((row, rowIndex) => (
								<tr key={rowIndex} className="border-b border-gray-200">
									{row.map((cell: any, colIndex: number) => (
										<td key={colIndex} className="py-2 px-3">
											{cell?.value ?? ""}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Footer Button */}
				<div className="flex justify-end mt-6">
					<button className="site-btn" onClick={onClose}>
						Next
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
