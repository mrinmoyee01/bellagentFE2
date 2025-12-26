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
		<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
			<DialogTitle className="text-lg font-semibold">
				{templateName}
				<div className="text-sm text-gray-500 font-normal mt-1">
					Show how individual agents contribute to overall framework performance.
				</div>
			</DialogTitle>

			<DialogContent>
				<TableContainer>
					<Table className="default v2">
						{/* ---------- HEADER ---------- */}
						<TableHead>
							<TableRow>
								{config.columns.map((col, idx) => (
									<TableCell key={idx} align={col.align ?? "left"}>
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
												<TableCell key={colIdx} align={col.align ?? "left"}>
													{value === "successful" ? (
														<span className="text-green-600">Successful</span>
													) : (
														<span className="text-gray-500">Not Applied</span>
													)}
												</TableCell>
											);
										}

										return (
											<TableCell key={colIdx} align={col.align ?? "left"}>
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
								<TableRow className="font-semibold">
									{config.columns.map((col, idx) => {
										if (idx === 0) {
											return <TableCell key={idx}>Total</TableCell>;
										}

										// 🔹 Qualification Rate → show %
										if (
											col.header === "Qualification Rate" &&
											typeof numericTotals[col.header] === "number"
										) {
											return (
												<TableCell key={idx} align="right">
													{numericTotals[col.header]}%
												</TableCell>
											);
										}

										// 🔹 Normal numeric totals
										if (typeof numericTotals[col.header] === "number") {
											return (
												<TableCell key={idx} align="right">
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
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</DialogContent>

			<DialogActions>
				<button className="site-btn border-btn gray" onClick={onClose}>
					Close Window
				</button>
			</DialogActions>
		</Dialog>
	);
};

export default TemplateActivityModal;
