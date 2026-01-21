import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from "@mui/material";

import { DASHBOARD_TEMPLATE_MODAL_CONFIG } from "@/configs/dashboardTemplateModalConfig";

interface TemplateActivityModalProps {
	open: boolean;
	onClose: () => void;
	templateSlug: string;
	templateName: string;
	agents: any[];
}

const TemplateActivityModal = ({ open, onClose, templateSlug, templateName, agents }: TemplateActivityModalProps) => {
	const config = DASHBOARD_TEMPLATE_MODAL_CONFIG.find((c) => c.templateSlug === templateSlug);

	if (!config) return null;

	/* ================= TOTAL CALCULATION =================
     Rule:
     - Numeric columns → SUM
     - Percentage / string / status → ignored
     - Backend-provided percentage → only displayed per row
  ====================================================== */

	const numericTotals: Record<string, number> = {};

	if (config.showTotalRow) {
		agents.forEach((agent) => {
			config.columns.forEach((col) => {
				const value = col.value(agent);

				if (typeof value === "number") {
					numericTotals[col.header] = (numericTotals[col.header] ?? 0) + value;
				}
				if (value === "No data yet") {
					numericTotals[col.header] = numericTotals[col.header] ?? 0;
				}
			});
		});
	}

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
				<span className="text-lg leading-[18px]">{templateName}</span>
				<div className="text-sm text-gray-600 dark:text-gray-300 font-normal mt-1">
					See how individual agents contribute to overall flow performance.
				</div>
			</DialogTitle>

			<DialogContent className="!pb-0 flex flex-col">
				<TableContainer className="w-full h-full overflow-x-auto">
					<Table stickyHeader className="default v2">
						{/* ---------- HEADER ---------- */}
						<TableHead>
							<TableRow>
								{config.columns.map((col, idx) => (
									<TableCell key={idx} align={col.align ?? "left"} className="text-nowrap">
										{col.header}
									</TableCell>
								))}
							</TableRow>
						</TableHead>

						{/* ---------- BODY ---------- */}
						<TableBody>
							{agents.map((agent, rowIdx) => (
								<TableRow key={rowIdx}>
									{config.columns.map((col, colIdx) => {
										const value = col.value(agent);

										/* CRM Sync → UI rendering here */
										if (col.header === "CRM Sync") {
											return (
												<TableCell
													key={colIdx}
													align={col.align ?? "left"}
													className="text-nowrap"
												>
													{value === "successful" ? (
														<span className="text-green-600">Successful</span>
													) : (
														<span className="text-gray-500 dark:text-gray-300 text-nowrap">
															Not Applied
														</span>
													)}
												</TableCell>
											);
										}

										return (
											<TableCell
												key={colIdx}
												align={col.align ?? "left"}
												className="first:!text-gray-600 dark:first:!text-gray-200 text-nowrap"
											>
												{Array.isArray(value)
													? value.map((line, i) => <div key={i}>{line}</div>)
													: col.header === "Qualification Rate"
														? `${value}%`
														: (value ?? "—")}
											</TableCell>
										);
									})}
								</TableRow>
							))}

							{/* ---------- TOTAL ROW ---------- */}
							{config.showTotalRow && (
								<TableRow
									className="font-semibold sticky bottom-0
								[&_.MuiTableCell-root]:relative [&_.MuiTableCell-root]:before:absolute [&_.MuiTableCell-root]:before:-top-0.25 [&_.MuiTableCell-root]:before:left-0 [&_.MuiTableCell-root]:before:w-full [&_.MuiTableCell-root]:before:h-0.25 [&_.MuiTableCell-root]:before:border-t-1 [&_.MuiTableCell-root]:before:border-t-gray-300 dark:[&_.MuiTableCell-root]:before:border-t-gray-700"
								>
									{config.columns.map((col, idx) => {
										if (idx === 0) {
											return (
												<TableCell
													key={idx}
													className="first:!text-gray-600 dark:first:!text-gray-200 text-nowrap !font-bold"
												>
													Total
												</TableCell>
											);
										}

										// 🔹 Qualification Rate → show %
										if (
											col.header === "Qualification Rate" &&
											typeof numericTotals[col.header] === "number"
										) {
											return (
												<TableCell key={idx} align="right" className="!font-bold">
													{numericTotals[col.header]}%
												</TableCell>
											);
										}

										// 🔹 Normal numeric totals
										if (typeof numericTotals[col.header] === "number") {
											return (
												<TableCell key={idx} align="right" className="!font-bold">
													{numericTotals[col.header]}
												</TableCell>
											);
										}

										// return (
										// 	<TableCell key={idx} align="right">
										// 		-
										// 	</TableCell>
										// );
									})}
									<TableCell align="right">&nbsp;</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</DialogContent>

			<DialogActions className="!py-4 border-t border-t-[#E9EAEB] dark:border-t-gray-600">
				<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
					<button onClick={onClose} className="site-btn border-btn gray v2">
						Close Window
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};

export default TemplateActivityModal;
