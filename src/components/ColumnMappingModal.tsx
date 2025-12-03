import { Dialog, DialogTitle, DialogContent, Avatar, TextField } from "@mui/material";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

export default function ColumnMappingModal({
	open,
	onClose,
	tableData,
	onSubmit,
}: {
	open: boolean;
	onClose: () => void;
	tableData: any[][]; // LeadData[][]
	onSubmit: (message: string) => void;
}) {
	const [input, setInput] = useState("");

	console.log(tableData);

	// ⛔ If no data, show friendly message
	if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
		return (
			<Dialog open={open} onClose={onClose}>
				<DialogTitle>No data found</DialogTitle>
				<DialogContent>Please load data first.</DialogContent>
			</Dialog>
		);
	}

	const aiIntroMessage = `
		Here is the initial table generated from your document.

		You can easily change rows and columns, or add/delete them based on your needs.
		`;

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
					maxWidth: "950px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left">Column Mapping</DialogTitle>

			<DialogContent>
				<div className="n-border-box">
					{/* AI Message */}
					<div className="ai-chat-container mb-5">
						<div className="chat-list justify-start pl-14">
							<Avatar
								src="/images/bellagent-logo-icon2.svg"
								sx={{ width: 40, height: 40 }}
								className="chat-avatar"
							/>
							<div className="message-area">
								<div className="message-top">
									<span className="nm">Bellagent</span>
								</div>
								<div className="message-box ai">
									<ReactMarkdown remarkPlugins={[remarkGfm]}>{aiIntroMessage}</ReactMarkdown>
								</div>
							</div>
						</div>

						{/* Table Preview */}
						<div className="bg-[#f3eaff] rounded-lg p-4 mt-4 border border-[#e3d8ff] overflow-x-auto">
							{/* Table START */}
							<table className="min-w-full border-collapse text-sm">
								<thead>
									<tr>
										{/* HEADER: use label from first row */}
										{tableData[0].map((col: any) => (
											<th
												key={col.key}
												className="border-b border-gray-300 py-2 px-3 text-left font-semibold"
											>
												{col.label}
											</th>
										))}
									</tr>
								</thead>

								<tbody>
									{tableData.map((row, rowIndex) => (
										<tr key={rowIndex} className="border-b border-gray-200">
											{row.map((cell: any, colIndex) => (
												<td key={colIndex} className="py-2 px-3">
													{cell?.value ?? ""}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
							{/* Table END */}

							<button className="site-btn border-btn gray v2 mt-3">Download This File</button>
						</div>

						{/* AI Follow-up Question */}
						<div className="chat-list justify-start pl-14 mt-6">
							<Avatar
								src="/images/bellagent-logo-icon2.svg"
								sx={{ width: 40, height: 40 }}
								className="chat-avatar"
							/>
							<div className="message-area">
								<div className="message-top">
									<span className="nm">Bellagent</span>
								</div>
								<div className="message-box ai">
									Are all the columns correct based on your document, or do you need any changes?
								</div>
							</div>
						</div>
					</div>

					{/* User Reply Box */}
					<div className="w-full mt-4 relative">
						<TextField
							placeholder="Type..."
							value={input}
							onChange={(e) => setInput(e.target.value)}
							fullWidth
							multiline
							minRows={3}
						/>
					</div>

					{/* Footer Actions */}
					<div className="flex justify-end gap-3 mt-6">
						<button className="site-btn border-btn gray v2">Save for later</button>
						<button
							className="site-btn"
							onClick={() => {
								onSubmit(input);
								onClose();
							}}
						>
							Continue
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
