/* eslint-disable @typescript-eslint/no-unused-vars */
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { ChevronRight } from "lucide-react";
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
	// empty fallback
	if (!tableData || tableData.length === 0) {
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
				{/* <DialogTitle>No Results Found</DialogTitle> */}
				<DialogContent>
					<div className="flex flex-col items-center text-center py-6">
						<span className="inline-flex justify-center items-center bg-[#fff2e6] dark:bg-[#dc6803]/25 w-25 h-25 rounded-full mb-5">
							<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
						</span>
						<h2 className="text-[22px] leading-[28px] font-semibold">No Results Found</h2>
						<span className="mt-1.5">No data returned from AI Scoring.</span>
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
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1040px",
					borderRadius: "12px",
				},
			}}
		>
			<DialogTitle className="flex flex-wrap items-center gap-4 justify-between">
				View Result
				<button onClick={handleDownloadCSV} className="site-btn sm !px-2.5 sm:!px-4">
					<DownloadIcon fontSize="small" />
					Download CSV File
				</button>
			</DialogTitle>
			<DialogContent>
				{/* TABLE */}
				<div className="overflow-auto site-table-c">
					<table className="site-table">
						<thead>
							<tr>
								{tableData[0].map((col: any, idx: number) => (
									<th key={idx} className="min-w-[160px]">
										{col.label}
									</th>
								))}
							</tr>
						</thead>

						<tbody>
							{tableData.map((row, rowIndex) => (
								<tr key={rowIndex}>
									{row.map((cell: any, colIndex: number) => (
										<td key={colIndex}>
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

				{/* FOOTER ACTIONS */}
				<div className="flex flex-wrap justify-between items-center mt-6 px-2 gap-4">
					<button className="site-btn sm:w-[220px]" onClick={onClose}>
						Save and Complete
					</button>

					<button
						className="site-btn border-btn gray v2 sm:w-[150px] flex items-center justify-center gap-2"
						onClick={onNext}
						// disabled
					>
						Next
						<ChevronRight size={18} />
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
