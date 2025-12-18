import { useEffect, useState } from "react";
import { Chip, TableContainer, Table, TableRow, TableCell, TableBody, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths";
import { useGetTemplateMetricsQuery } from "@/store/api/templateApi";
import {
	useGetPlansCatalogQuery,
	useGetSelectedTemplatesQuery,
	useSelectPlanTemplatesMutation,
} from "@/store/api/subscriptionApi";
import TemplateSelectorModal from "@/components/TemplateSelectorModal";

const SubscriberDashboardPage = () => {
	const navigate = useNavigate();
	const user = useSelector((state: RootState) => state.auth.user);
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);
	const { data: plansCatalog, isLoading: plansLoading } = useGetPlansCatalogQuery();
	const { data: selectedTemplatesData, isLoading: isLoadingSelected } = useGetSelectedTemplatesQuery();
	const [selectPlanTemplates, { isLoading: isResolvingSelectedTemplates }] = useSelectPlanTemplatesMutation();

	const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
	const [showTemplateModal, setShowTemplateModal] = useState(false);
	const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([]);

	const templateLimit = selectedPlan?.defaultTemplateLimit as number | null | undefined;

	const {
		data: allTemplateMetrics = [],
		isLoading: isMetricsLoading,
		isError: isMetricsError,
	} = useGetTemplateMetricsQuery();

	const defaultMetrics = ["Total Interactions", "Leads Synced To CRM"];

	useEffect(() => {
		if (plansLoading) return;
		if (!Array.isArray(plansCatalog)) return;
		if (!currentSubscription?.planKey) return;

		const plan = plansCatalog.find((p: any) => p.key === currentSubscription.planKey);

		if (plan) {
			setSelectedPlan(plan);
		}
	}, [plansLoading, plansCatalog, currentSubscription?.planKey]);

	const selectedTemplatesLength = selectedTemplatesData?.templates?.length ?? null;
	useEffect(() => {
		if (isLoadingSelected) return;

		// open modal only when NO templates are selected
		if (selectedTemplatesLength === 0) {
			setShowTemplateModal(true);
		} else {
			setShowTemplateModal(false);
		}
	}, [isLoadingSelected, selectedTemplatesLength]);

	const metricsByTemplate: Record<string, string[]> = {
		"80cff553-d2dc-4c7d-b8bb-d08738c96d56": [
			"Number of Total interactions which the agent had",
			"Number of interactions successfully handled entirely by the agent",
			"Number of interactions escalated to a human",
		],
		"31d7db4c-838a-4241-b3e2-771ce76b84e4": [
			"Number of rows/contacts processed",
			"Number of leads successfully synced to the CRM",
		],
		"7fa9085c-9642-40b8-b696-0df311b3dbed": [
			"Number of Total interactions which the agent had",
			"Number of leads qualified",
			"Number of leads unqualified",
			"Number of leads successfully synced to the CRM",
		],
	};

	const handleTemplates = async () => {
		if (!selectedPlan) return;
		if (selectedTemplateIds.length === 0) return;

		try {
			await selectPlanTemplates({
				templateIds: selectedTemplateIds,
			}).unwrap();

			setShowTemplateModal(false);
			setSelectedTemplateIds([]);
		} catch (e: any) {
			console.error(e);
			// toast.error(e?.message ?? "Failed to select templates");
		}
	};

	return (
		<>
			{/* Page Header - conditionally hide "Welcome to Bellagent" for subscribers with null subscription */}
			{!(user?.roleWithPermission?.slug === "subscriber" && currentSubscription === null) && (
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold text-foreground tracking-tight">
						Welcome, {user?.fullName}!
					</h1>
					{/* <p className="text-sm text-muted-foreground">
						Your no-code AI workspace to build and deploy intelligent agents effortlessly.
					</p> */}
				</div>
			)}

			<div className="flex flex-col items-start bg-brand-100 dark:bg-[#2c2544] rounded-xl p-5 sm:6 md:p-8 gap-5 mt-6 text-gray-900 dark:text-gray-200 text-md leading-[24px]">
				<h2 className="font-bold text-[24px] leading-[30px]">Welcome to Bellagent</h2>
				<p>
					You’re all set. Explore our ready-to-use frameworks to see how Bellagent can automate your workflows
					and help you build your first agent with confidence.
				</p>
				<button onClick={() => navigate(`/dashboard/ai-agents/add`)} className="site-btn">
					Explore Agent Frameworks to Get Started
				</button>
			</div>

			{/* =======================
			 *  Dynamic Summary Cards (Top KPI)
			 *  ======================= */}
			<div className="mt-8 hidden">
				<div className="flex flex-wrap -m-2 lg:-m-4">
					{/* Loading skeletons */}
					{isMetricsLoading &&
						Array.from({ length: 3 }).map((_, i) => (
							<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4" key={`skeleton-${i}`}>
								<div className="rounded-2xl border border-violet-200/70 bg-white dark:bg-violet-950/20 p-4 shadow-sm animate-pulse">
									<div className="h-5 w-2/3 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
									<div className="space-y-3">
										<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded" />
										<div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded" />
										<div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded" />
									</div>
								</div>
							</div>
						))}

					{/* Error state */}
					{isMetricsError && !isMetricsLoading && (
						<div className="col-span-full rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
							Failed to load metrics. Please try again.
						</div>
					)}

					{/* Empty state */}
					{!isMetricsLoading && !isMetricsError && allTemplateMetrics.length === 0 && (
						<div className="col-span-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-transparent p-6 text-center">
							<p className="text-gray-600 dark:text-gray-300 text-sm">No metrics available yet.</p>
						</div>
					)}

					{/* Data cards */}
					{!isMetricsLoading &&
						!isMetricsError &&
						allTemplateMetrics
							.filter((tpl) => tpl.name !== "Qualification Studio (Email)" && tpl.name !== "LeadLens")
							.map((tpl) => (
								<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4" key={tpl.id}>
									<div className="flex flex-col bg-[#F1EDFF] border border-[#BAA3FF] dark:bg-[#2c2544] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5 h-full">
										<div className="flex items-start gap-3">
											<h3 className="text-gray-900 dark:text-white text-[18px] leading-[28px] font-semibold w-full flex-1 pr-3 [word-break:break-word]">
												{tpl.name}
											</h3>
											<Chip label="Active" className="light-green ml-auto" />
											<span className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-600">
												<img alt="" className="w-5" src="/images/icons/dots-vertical.svg" />
											</span>
										</div>
										{tpl.description && (
											<p className="block text-[13px] leading-[17px] text-gray-600 dark:text-gray-300 font-medium mt-3">
												{tpl.description}
											</p>
										)}

										<div className="mt-4 space-y-3 text-sm">
											{(metricsByTemplate[tpl.id] || defaultMetrics).map((metric) => (
												<div
													key={metric}
													className="flex items-center justify-between border-b border-b-[#B8B8B8] dark:border-gray-500 py-2.5"
												>
													<span className="text-sm leading-[18px] text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap overflow-hidden text-ellipsis pr-2">
														{metric}
													</span>

													<span className="text-sm leading-[18px] text-black dark:text-white font-bold">
														{Math.floor(Math.random() * 10) + 1}
													</span>
												</div>
											))}
										</div>

										<div className="flex flex-wrap items-center gap-2 mt-auto pt-8">
											<button
												type="button"
												// onClick={() => navigate(pagePaths.aiAgent.list)}
												onClick={() => navigate(`${pagePaths.aiAgent.list}?id=${tpl.id}`)}
												className="w-full flex-1 py-1 px-3 min-h-9 bg-white dark:bg-[#4e456c] text-sm text-brand-600 dark:text-white hover:bg-[var(--brand-500)] hover:text-white rounded-full transition-all duration-500 cursor-pointer outline-none"
											>
												View Agents
											</button>
										</div>
									</div>
								</div>
							))}
				</div>

				{showTemplateModal && selectedPlan && (
					<TemplateSelectorModal
						isOpen={showTemplateModal}
						templateLimit={templateLimit}
						onClose={() => {
							setShowTemplateModal(false);
							setSelectedTemplateIds([]);
						}}
						selectedPlan={selectedPlan!}
						selectedTemplateIds={selectedTemplateIds}
						onTemplateSelect={setSelectedTemplateIds}
						onProceed={() => {
							setShowTemplateModal(false);
							handleTemplates();
						}}
						isProcessing={isResolvingSelectedTemplates}
					/>
				)}
			</div>

			{/* NEW DESIGN START */}
			<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] p-6 mt-6">
				<div className="flex flex-col gap-0.5 text-gray-600 dark:text-gray-400 text-sm leading-[18px] font-normal">
					<h3 className="text-gray-900 dark:text-white text-lg leading-[24px] font-semibold">
						Recent Activity by Framework
					</h3>
					<span>Latest performance metrics across active frameworks</span>
				</div>
				<div className="flex flex-wrap items-center gap-2 py-5 border-b border-b-[#E9EAEB] dark:border-b-gray-600 text-gray-500 dark:text-gray-200 text-md leading-[28px] font-semibold">
					<span>Filter by</span>
					<button className="site-btn filter-btn active">Day</button>
					<button className="site-btn filter-btn">Week</button>
					<button className="site-btn filter-btn">Month</button>
				</div>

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
						Launch your first agent using a ready-to-run framework and get real-time status updates.
					</span>
					<button className="site-btn border-btn gray mt-4">Create Your First Agent</button>
				</div>

				<div className="flex flex-wrap -mx-1 mt-6">
					{/* BOX 1 */}
					<div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
						<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
							<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
								<h3 className="w-full flex-1">Sales Intelligence</h3>
								<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
									<img src="/images/icons/preview-icon.svg" alt="preview" className="w-5 h-auto" />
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
					</div>

					{/* BOX 2 */}
					<div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
						<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
							<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
								<h3 className="w-full flex-1">Qualification Studio</h3>
								<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
									<img src="/images/icons/preview-icon.svg" alt="preview" className="w-5 h-auto" />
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
					</div>

					{/* BOX 3 */}
					<div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
						<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
							<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
								<h3 className="w-full flex-1">Email Qualifier</h3>
								<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
									<img src="/images/icons/preview-icon.svg" alt="preview" className="w-5 h-auto" />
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
					</div>

					{/* BOX 4 */}
					<div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
						<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
							<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
								<h3 className="w-full flex-1">Meeting Prep Agent</h3>
								<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
									<img src="/images/icons/preview-icon.svg" alt="preview" className="w-5 h-auto" />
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
					</div>

					{/* BOX 5 */}
					<div className="flex flex-col p-1 w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 2xl:1/4">
						<div className="flex flex-col border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] min-h-full">
							<div className="flex flex-wrap gap-3 items-center text-gray-900 dark:text-white text-lg leading-[24px] font-semibold px-4.5 py-4.5 border-b border-b-[#E9EAEB] dark:border-b-gray-600">
								<h3 className="w-full flex-1">SupportFlow</h3>
								<button className="site-btn border-btn gray !p-0 w-9 !h-9 !min-h-1">
									<img src="/images/icons/preview-icon.svg" alt="preview" className="w-5 h-auto" />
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
					</div>
				</div>
			</div>
			{/* NEW DESIGN END */}
		</>
	);
};

export default SubscriberDashboardPage;
