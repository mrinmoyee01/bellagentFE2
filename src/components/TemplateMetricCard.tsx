import { useState } from "react";
import { TableContainer, Table, TableRow, TableCell, TableBody, Tooltip } from "@mui/material";
import { ExternalLink } from "lucide-react";

import TemplateActivityModal from "./TemplateActivityModal";

import { DASHBOARD_TEMPLATE_CONFIG } from "@/configs/dashboardTemplateConfig";

interface TemplateMetricCardProps {
	item: {
		template: {
			id: string;
			name: string;
			slug: string; // 👈 THIS IS USED
		};
		summary: any;
		agents: any[];
	};
}

const TemplateMetricCard = ({ item }: TemplateMetricCardProps) => {
	const [open, setOpen] = useState(false);

	const config = DASHBOARD_TEMPLATE_CONFIG.find((c) => c.templateSlug === item.template.slug);

	if (!config) {
		console.warn("No dashboard config found for slug:", item.template.slug);
		return null;
	}

	return (
		<>
			<div className="flex flex-col p-1 w-full sm:w-1/2 xl:w-1/3 min-h-[408px]">
				<div className="flex flex-col bg-white dark:bg-gray-800 border border-[#E9EAEB] dark:border-gray-700 rounded-[10px] min-h-full shadow-sm">
					{/* Header */}
					<div className="flex items-center px-3.75 py-4 border-b border-b-[#E9EAEB] dark:border-b-gray-700">
						<h3 className="flex-1 text-lg leading-[20px] font-semibold text-gray-900 dark:text-white">
							{item.template.name}
						</h3>

						<button
							className="site-btn border-btn gray !p-0 w-9 !min-h-9 !min-w-9 [&_svg]:text-[#A4A7AE] dark:[&_svg]:text-gray-500 hover:[&_svg]:text-white"
							onClick={() => setOpen(true)}
						>
							{/* <img src="/images/icons/preview-icon.svg" alt="view" className="w-5 h-auto" /> */}
							<ExternalLink size={20} className="transition-all duration-300" />
						</button>
					</div>

					{/* Metrics */}
					<div className="p-3.75">
						<TableContainer>
							<Table className="default v2 info-table">
								<TableBody>
									{config.rows.map((row, idx) => (
										<TableRow key={idx}>
											<TableCell>{row.label}</TableCell>

											<TableCell align="right" className="text-nowrap">
												{row.value(item.summary) ?? "—"}
											</TableCell>

											<TableCell>
												{row.tooltip ? (
													<Tooltip title={row.tooltip} arrow placement="right-start">
														<button className="icon-btn sm">
															<img
																src="/images/icons/help-circle.svg"
																alt="help"
																className="default !w-4"
															/>
														</button>
													</Tooltip>
												) : (
													<span className="inline-block w-4" />
												)}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TableContainer>
					</div>
				</div>
			</div>

			{/* MODAL */}
			<TemplateActivityModal
				open={open}
				onClose={() => setOpen(false)}
				templateSlug={item.template.slug}
				templateName={item.template.name}
				agents={item.agents}
			/>
		</>
	);
};

export default TemplateMetricCard;
