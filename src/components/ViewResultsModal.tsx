/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { Save, ChevronRight } from "lucide-react";
import DownloadIcon from "@mui/icons-material/Download";
import Avatar from "@mui/material/Avatar";

export default function ViewResultsModal({
	open,
	onClose,
	tableData,
	onNext,
}: {
	open: boolean;
	onClose: () => void;
	tableData: any[][]; // [{ key, label, value }] per row
	onNext: () => void;
}) {
	console.log(tableData, "tableData==");
	// empty fallback
	if (!tableData || tableData.length === 0) {
		return (
			<Dialog open={open} onClose={onClose}>
				<DialogTitle>No Results Found</DialogTitle>
				<DialogContent>No data returned from AI Scoring.</DialogContent>
			</Dialog>
		);
	}

	// create CSV function
	const handleDownloadCSV = () => {
		const header = tableData[0].map((c: any) => c.label).join(",");
		const rows = tableData.map((row) => row.map((c: any) => `"${c.value ?? ""}"`).join(",")).join("\n");

		const csv = header + "\n" + rows;
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);

		const link = document.createElement("a");
		link.href = url;
		link.setAttribute("download", "results.csv");
		link.click();
	};

	// initials helper
	const getInitials = (name?: string) => {
		if (!name) return "A";
		const parts = name.split(" ");
		return parts
			.map((p) => p[0]?.toUpperCase())
			.join("")
			.slice(0, 2);
	};

	return (
		<Dialog
			open={open}
			onClose={(_, r) => {
				if (["backdropClick", "escapeKeyDown"].includes(r)) return;
				onClose();
			}}
			fullWidth
			maxWidth="lg"
			PaperProps={{
				sx: {
					borderRadius: "12px",
					padding: "0px",
				},
			}}
		>
			{/* HEADER */}
			<div className="flex justify-between items-center px-6 pt-5 pb-2">
				<h2 className="text-[22px] font-semibold">View Result</h2>

				<button onClick={handleDownloadCSV} className="site-btn flex items-center gap-2 !py-2">
					<DownloadIcon fontSize="small" />
					Download CSV File
				</button>
			</div>

			<DialogContent sx={{ paddingTop: 0 }}>
				{/* TABLE */}
				<div className="w-full border rounded-xl bg-white overflow-hidden">
					<div className="overflow-auto max-h-[480px]">
						<table className="min-w-full border-collapse text-sm">
							<thead>
								<tr className="bg-gray-100 text-gray-700">
									{tableData[0].map((col: any, idx: number) => (
										<th
											key={idx}
											className="border-b border-gray-300 py-3 px-4 text-left font-semibold"
										>
											{col.label}
										</th>
									))}
								</tr>
							</thead>

							<tbody>
								{tableData.map((row, rowIndex) => (
									<tr key={rowIndex} className="border-b border-gray-200 hover:bg-gray-50 transition">
										{row.map((cell: any, colIndex: number) => (
											<td key={colIndex} className="py-3 px-4">
												{/* Avatar column — detect field like 'name' */}
												{cell?.key === "name" ? (
													<div className="flex items-center gap-2">
														<Avatar
															sx={{
																width: 32,
																height: 32,
																bgcolor: "#FBE4A2",
																color: "#222",
																fontSize: "14px",
																fontWeight: "bold",
															}}
														>
															{getInitials(cell.value)}
														</Avatar>
														<span>{cell.value}</span>
													</div>
												) : (
													(cell?.value ?? "")
												)}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* FOOTER ACTIONS */}
				<div className="flex justify-between items-center mt-6 px-2">
					<button className="site-btn !py-3 w-[220px]" onClick={onClose}>
						Save and Complete
					</button>

					<button
						className="site-btn border-btn gray v2 !py-3 w-[150px] flex items-center justify-center gap-2"
						onClick={onNext}
						disabled
					>
						Next
						<ChevronRight size={18} />
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
