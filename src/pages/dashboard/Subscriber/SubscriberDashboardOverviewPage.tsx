import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import type { RootState } from "@/store/store";
import type { iTemplateActivityItem } from "@/store/api/templateApi";
import TemplateMetricCard from "@/components/TemplateMetricCard";

// import { usePermissions } from "@/hooks/usePermissions";

interface SubscriberDashboardOverviewPageProps {
	agentActivity: iTemplateActivityItem[];
	isLoading: boolean;
	period: "day" | "week" | "month";
	onPeriodChange: (p: "day" | "week" | "month") => void;
}

const SubscriberDashboardOverviewPage = ({
	agentActivity,
	isLoading,
	period,
	onPeriodChange,
}: SubscriberDashboardOverviewPageProps) => {
	// const { getResourcePermissions } = usePermissions();
	const navigate = useNavigate();
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);

	// Get Agent view  permissions
	// const auditLogsPermissions = getResourcePermissions("view-ai-agents");

	const isPreDeploy = agentActivity.length === 0;
	// const isInFlight = agentActivity.length > 0;

	if (isLoading) {
		return (
			<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] p-6 mt-6">
				<div className="flex items-center justify-center min-h-[260px]">
					<span className="text-gray-500 text-sm">Loading activity…</span>
				</div>
			</div>
		);
	}

	return (
		<>
			{/* NEW DESIGN START */}
			<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] mt-6">
				<div className="p-4 md:p-6">
					<div className="flex flex-col gap-0.5 text-gray-600 dark:text-gray-400 text-sm leading-[18px] font-normal">
						<h3 className="text-gray-900 dark:text-white text-lg leading-[24px] font-semibold">
							Recent Activity by Framework
						</h3>
						<span>Latest performance metrics across active frameworks</span>
					</div>
					<div className="flex flex-wrap items-center gap-2 pt-5 text-gray-500 dark:text-gray-200 text-md leading-[28px] font-semibold">
						<span>Filter by</span>
						<button
							className={`site-btn filter-btn md ${period === "day" ? "active" : ""}`}
							onClick={() => onPeriodChange("day")}
						>
							Day
						</button>

						<button
							className={`site-btn filter-btn md ${period === "week" ? "active" : ""}`}
							onClick={() => onPeriodChange("week")}
						>
							Week
						</button>

						<button
							className={`site-btn filter-btn md ${period === "month" ? "active" : ""}`}
							onClick={() => onPeriodChange("month")}
						>
							Month
						</button>
					</div>
				</div>

				{isPreDeploy ? (
					/* ================= PRE-DEPLOY  ================= */
					<div className="p-6">
						<div className="flex flex-col items-center justify-center min-h-[260px] md:min-h-[316px] text-gray-900 dark:text-white text-center">
							<span className="inline-flex justify-center items-center bg-brand-100 dark:bg-gray-700 w-12 h-12 rounded-full">
								<img
									src="/images/icons/clock-rewind.svg"
									alt="clock-rewind"
									className="w-6 h-auto dark:filter dark:brightness-0 dark:invert dark:opacity-80"
								/>
							</span>
							<span className="text-lg font-medium mt-4">No activity yet</span>
							<span className="text-gray-700 dark:text-gray-400 text-md leading-[20px] font-normal mt-3">
								Launch your first agent using a ready-to-run flow and get real-time status updates.
							</span>
							{currentSubscription?.planKey === "starter" ? (
								<button
									className="site-btn border-btn gray mt-4"
									onClick={() => navigate("/dashboard/ai-agents/add")}
								>
									Create Your First Agent
								</button>
							) : currentSubscription ? (
								<button
									className="site-btn border-btn gray mt-4"
									onClick={() => navigate("/dashboard/ai-agents/add")}
								>
									Explore Agent Flows to Get Started
								</button>
							) : null}
						</div>
					</div>
				) : (
					/* ================= IN-FLIGHT ================= */
					<div className="bg-[#F5F5F5] dark:bg-gray-900/50 p-3 sm:p-4 md:p-6">
						<div className="flex flex-wrap -mx-1">
							{agentActivity.map((item) => (
								<TemplateMetricCard key={item.template.id} item={item} />
							))}
							{/* BOX 1 */}
							{/* <div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
								<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
									<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
										<h3 className="w-full flex-1">Sales Intelligence</h3>
										<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
											<img
												src="/images/icons/preview-icon.svg"
												alt="preview"
												className="w-5 h-auto"
											/>
										</button>
									</div>

									<div className="p-4">
										<TableContainer>
											<Table className="default v2 info-table">
												<TableBody>
													<TableRow>
														<TableCell>Qualified Leads / Total Runs</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">128 / 420</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Shows how many analyzed leads met your qualification criteria out of all runs."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Qualified Leads Scored 80%+</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">76%</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Percentage of qualified leads that received a high confidence score."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
												</TableBody>
											</Table>
										</TableContainer>
									</div>
								</div>
							</div> */}

							{/* BOX 2 */}
							{/* <div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
								<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
									<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
										<h3 className="w-full flex-1">Qualification Studio</h3>
										<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
											<img
												src="/images/icons/preview-icon.svg"
												alt="preview"
												className="w-5 h-auto"
											/>
										</button>
									</div>

									<div className="p-4">
										<TableContainer>
											<Table className="default v2 info-table">
												<TableBody>
													<TableRow>
														<TableCell>Qualified Leads / Total Runs</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">94 / 310</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Number of leads that qualified compared to all completed qualification runs."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Conversions Started</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">57</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Leads that completed qualification and clicked your call-to-action."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Retargetable Drop-Off Leads</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">29</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Leads who exited early but shared contact details for follow-up."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
												</TableBody>
											</Table>
										</TableContainer>
									</div>
								</div>
							</div> */}

							{/* BOX 3 */}
							{/* <div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
								<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
									<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
										<h3 className="w-full flex-1">Email Qualifier</h3>
										<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
											<img
												src="/images/icons/preview-icon.svg"
												alt="preview"
												className="w-5 h-auto"
											/>
										</button>
									</div>

									<div className="p-4">
										<TableContainer>
											<Table className="default v2 info-table">
												<TableBody>
													<TableRow>
														<TableCell>Qualified Leads / Total Runs</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">62 / 215</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Leads successfully qualified through email-based workflows."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Email Conversions Started</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">41</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Leads who clicked the email CTA and continued the conversation."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Retargetable Email Leads</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">18</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Leads who dropped off but can be re-engaged via email."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
												</TableBody>
											</Table>
										</TableContainer>
									</div>
								</div>
							</div> */}

							{/* BOX 4 */}
							{/* <div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
								<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
									<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
										<h3 className="w-full flex-1">Meeting Prep Agent</h3>
										<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
											<img
												src="/images/icons/preview-icon.svg"
												alt="preview"
												className="w-5 h-auto"
											/>
										</button>
									</div>

									<div className="p-4">
										<TableContainer>
											<Table className="default v2 info-table">
												<TableBody>
													<TableRow>
														<TableCell>Meeting Preps Completed</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">22 / 30</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Shows how many target contacts have meeting prep completed."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Total Meeting Notes Added</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">47</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Total notes generated to support upcoming or past meetings."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
												</TableBody>
											</Table>
										</TableContainer>
									</div>
								</div>
							</div> */}

							{/* BOX 5 */}
							{/* <div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
								<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
									<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
										<h3 className="w-full flex-1">SupportFlow</h3>
										<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
											<img
												src="/images/icons/preview-icon.svg"
												alt="preview"
												className="w-5 h-auto"
											/>
										</button>
									</div>

									<div className="p-4">
										<TableContainer>
											<Table className="default v2 info-table">
												<TableBody>
													<TableRow>
														<TableCell>Support Conversations Completed</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">9</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Number of unique automated support workflows configured."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Automatically Resolved Conversations</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">184</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Support conversations fully handled without human involvement."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
													<TableRow>
														<TableCell>Escalated to Human Support</TableCell>
														<TableCell>
															<span className="block text-right text-nowrap">24</span>
														</TableCell>
														<TableCell>
															<Tooltip
																title="Conversations that required handoff to a support agent."
																placement="right-start"
																arrow
															>
																<button className="icon-btn sm">
																	<img
																		src="/images/icons/help-circle.svg"
																		alt="help"
																		className="default !w-4 !h-auto"
																	/>
																</button>
															</Tooltip>
														</TableCell>
													</TableRow>
												</TableBody>
											</Table>
										</TableContainer>
									</div>
								</div>
							</div> */}
						</div>
					</div>
				)}
			</div>
			{/* NEW DESIGN END */}
		</>
	);
};

export default SubscriberDashboardOverviewPage;
