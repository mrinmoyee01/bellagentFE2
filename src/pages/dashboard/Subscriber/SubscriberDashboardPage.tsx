import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import SubscriberDashboardOverviewPage from "./SubscriberDashboardOverviewPage";

// eslint-disable-next-line import/order
import type { RootState } from "@/store/store";

// import { useGetTemplateMetricsQuery } from "@/store/api/templateApi";
import { useGetPlansCatalogQuery, useSelectPlanTemplatesMutation } from "@/store/api/subscriptionApi";
import TemplateSelectorModal from "@/components/TemplateSelectorModal";
import { useGetAgentActivityQuery } from "@/store/api/templateApi";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";

const SubscriberDashboardPage = () => {
	const navigate = useNavigate();
	const { hasPermission } = usePermissions();
	const user = useSelector((state: RootState) => state.auth.user);
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);
	const { data: plansCatalog, isLoading: plansLoading } = useGetPlansCatalogQuery();

	const [selectPlanTemplates, { isLoading: isResolvingSelectedTemplates }] = useSelectPlanTemplatesMutation();

	const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
	const [isTemplateSelectionActionRequired, setIsTemplateSelectionActionRequired] = useState(false);
	const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([]);

	const canManageAgent = hasPermission(PERMISSION_SLUGS.AI_AGENTS.MANAGE);
	const canViewPlan = hasPermission(PERMISSION_SLUGS.PLANS.VIEW);
	console.log(canManageAgent, "==", canViewPlan);

	// Activity related

	const [period, setPeriod] = useState<"day" | "week" | "month">("day");
	const { data: agentActivity = [], isLoading } = useGetAgentActivityQuery({ period });

	const isPreDeploy = agentActivity.length === 0;

	const templateLimit = selectedPlan?.defaultTemplateLimit as number | null | undefined;

	useEffect(() => {
		if (plansLoading) return;
		if (!Array.isArray(plansCatalog)) return;
		if (!currentSubscription?.planKey) return;

		const plan = plansCatalog.find((p: any) => p.key === currentSubscription.planKey);

		if (plan) {
			setSelectedPlan(plan);
		}
	}, [plansLoading, plansCatalog, currentSubscription?.planKey]);

	const isTemplateRequired = currentSubscription?.templateSelectionActionRequired ?? false;

	useEffect(() => {
		if (!selectedPlan) return;
		setIsTemplateSelectionActionRequired(isTemplateRequired);
	}, [selectedPlan, isTemplateRequired]);

	const handleTemplates = async () => {
		if (!selectedPlan) return;
		if (selectedTemplateIds.length === 0) return;

		try {
			await selectPlanTemplates({
				templateIds: selectedTemplateIds,
			}).unwrap();

			setIsTemplateSelectionActionRequired(false);
			setSelectedTemplateIds([]);
		} catch (e: any) {
			console.error(e);
			// toast.error(e?.message ?? "Failed to select templates");
		}
	};

	return (
		<>
			{/* Page Header - conditionally hide "Welcome to Bellagent" for subscribers with null subscription */}
			{isPreDeploy && !(user?.roleWithPermission?.slug === "subscriber" && currentSubscription === null) && (
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold text-foreground tracking-tight">
						Welcome, {user?.fullName?.split(" ")[0]}!
					</h1>
					{/* <p className="text-sm text-muted-foreground">
						Your no-code AI workspace to build and deploy intelligent agents effortlessly.
					</p> */}
				</div>
			)}

			<div className="flex flex-col items-start bg-brand-100 dark:bg-[#2c2544] rounded-xl p-5 sm:p-6 md:p-8 gap-5 mt-6 text-gray-900 dark:text-gray-200 text-md leading-[24px] text-center sm:text-left">
				<h2 className="font-bold text-[24px] leading-[30px] w-full">
					{isPreDeploy ? "Welcome to Bellagent" : "Keep Building with Bellagent"}
				</h2>

				{currentSubscription?.planKey === "starter" && isPreDeploy && (
					<p>
						Setup your first agent using your selected flow to start automating your workflow and see
						results right away.
					</p>
				)}

				{currentSubscription?.planKey !== "starter" && isPreDeploy && (
					<p>
						You’re all set. Explore our ready-to-use frameworks to see how Bellagent can automate your
						workflows and help you build your first agent with confidence.
					</p>
				)}

				{!isPreDeploy && (
					<p>
						Create another agent to expand automation, or upgrade your plan to build across multiple
						frameworks.
					</p>
				)}

				{isPreDeploy && canManageAgent ? (
					currentSubscription?.planKey === "starter" ? (
						<button onClick={() => navigate("/dashboard/ai-agents/add")} className="site-btn">
							Create Your First Agent
						</button>
					) : currentSubscription ? (
						<button onClick={() => navigate("/dashboard/ai-agents/add")} className="site-btn">
							Explore AI Agent Frameworks to Get Started
						</button>
					) : null
				) : (
					<div className="w-full flex flex-wrap justify-center sm:justify-start gap-3">
						{canManageAgent && (
							<button onClick={() => navigate("/dashboard/ai-agents/add")} className="site-btn">
								Create Another Agent
							</button>
						)}

						<button
							onClick={() =>
								navigate("/dashboard/profile", {
									state: {
										activeTab: "plan",
										openCreditModal: false,
									},
								})
							}
							className="site-btn border-btn gray v2"
						>
							View Upgrade Options
						</button>
					</div>
				)}
			</div>
			{!isPreDeploy && (
				<div className="space-y-1 mt-8">
					<h1 className="text-2xl font-semibold text-foreground tracking-tight">
						Welcome, {user?.fullName?.split(" ")[0]}!
					</h1>
				</div>
			)}

			{/* =======================
			 *  Dynamic Summary Cards (Top KPI)
			 *  ======================= */}
			<div className="mt-8 hidden">
				{isTemplateSelectionActionRequired && selectedPlan && (
					<TemplateSelectorModal
						isOpen={isTemplateSelectionActionRequired}
						templateLimit={templateLimit}
						onClose={() => {
							setIsTemplateSelectionActionRequired(false);
							setSelectedTemplateIds([]);
						}}
						selectedPlan={selectedPlan!}
						selectedTemplateIds={selectedTemplateIds}
						onTemplateSelect={setSelectedTemplateIds}
						onProceed={() => {
							handleTemplates();
						}}
						isProcessing={isResolvingSelectedTemplates}
					/>
				)}
			</div>

			<SubscriberDashboardOverviewPage
				agentActivity={agentActivity}
				isLoading={isLoading}
				period={period}
				onPeriodChange={setPeriod}
			/>
		</>
	);
};

export default SubscriberDashboardPage;
