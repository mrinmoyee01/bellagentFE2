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
	headers: string[];
	loading?: boolean;
	onReload: () => void;
}

export default function ColumnMappingModal({
	open,
	onClose,
	tableData,
	headers,
	loading,
	onReload,
}: ColumnMappingModalProps) {
	const hasData = Array.isArray(tableData) && tableData.length > 0;
	const showLoader = loading && hasData;

	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				if (["backdropClick", "escapeKeyDown"].includes(reason)) return;
				onClose();
			}}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: hasData ? "1000px" : "500px",
					borderRadius: "10px",
				},
			}}
		>
			{(showLoader || hasData) && (
				<DialogTitle className="!text-left flex justify-between items-center pr-4">
					Preview
					<IconButton onClick={onClose}>
						<CloseIcon />
					</IconButton>
				</DialogTitle>
			)}

			<DialogContent>
				{/* 🔥 LOADER ALWAYS RENDERS WHEN loading=true */}
				{showLoader && (
					<div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-md px-4 py-3 mb-4">
						<div className="flex items-center gap-3">
							<div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
							<div className="text-sm text-blue-900">
								<div className="font-medium">Processing additional records...</div>
								<div className="text-xs text-blue-700">Profiles are being extracted in real-time.</div>
							</div>
						</div>

						<div className="text-xs font-medium text-blue-800">{tableData.length} loaded</div>
					</div>
				)}

				{!hasData ? (
					<div className="flex flex-col items-center text-center py-6">
						<span className="inline-flex justify-center items-center bg-[#fff2e6] w-25 h-25 rounded-full mb-5">
							<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
						</span>
						<h2 className="text-[22px] font-semibold">No data found</h2>
						<span className="mt-1.5">Please load data first.</span>
						<div className="mt-6">
							<button className="site-btn" onClick={onClose}>
								Cancel
							</button>
						</div>
					</div>
				) : (
					<>
						<div className="overflow-auto site-table-c">
							<table className="site-table">
								<thead>
									<tr>
										{headers.map((header) => (
											<th key={header}>{header}</th>
										))}
									</tr>
								</thead>
								<tbody>
									{tableData.slice(0, 10).map((row, rowIndex) => (
										<tr key={rowIndex}>
											{headers.map((header) => {
												const cell = row.find(
													(f) => f.label?.toLowerCase() === header?.toLowerCase()
												);
												return <td key={header}>{cell?.value || ""}</td>;
											})}
										</tr>
									))}
								</tbody>
							</table>
						</div>

						<div className="flex justify-end mt-4">
							<button
								type="button"
								className="site-btn border-btn gray v2"
								onClick={onReload}
								disabled={loading}
							>
								Upload / Change Source
							</button>
							&nbsp;&nbsp;
							<button
								className={`site-btn ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
								onClick={onClose}
								disabled={loading}
							>
								Next
							</button>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
