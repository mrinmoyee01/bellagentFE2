import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
import { Fragment } from "react/jsx-runtime";
import { CalendarCheck2, UserCheck } from "lucide-react";
import { useEffect } from "react";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { pagePaths } from "@/configs/pagePaths";
import { useGetTemplatesQuery } from "@/store/api/templateApi";
import { useGetAccessibleTemplatesQuery, useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import type { iTemplate } from "@/types/templateTypes";
// eslint-disable-next-line import/order
import BackButton from "@/components/ui/BackButton";
// import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

import { useAgentLimitModal } from "@/hooks/useAgentLimitModal";
import { AgentLimitModal } from "@/components/modals/AgentLimitModal";

const AddAiAgentTemplatePage = () => {
	const navigate = useNavigate();
	// const { canCreate, used, limit } = useAgentCreationAllowance();

	const { refetch, isFetching: isSubscriptionLoading } = useGetCurrentSubscriptionQuery();

	useEffect(() => {
		refetch(); // 🔥 force latest subscription data
	}, []);

	const {
		open: agentLimitModalOpen,
		usage: agentLimitUsage,
		closeModal: closeAgentLimitModal,
		goToUpgrade: goToAgentUpgrade,
		ensureAgentAccess,
	} = useAgentLimitModal({ autoTrigger: true });

	// If templateLimit is null => unlimited access => skip fetching selected templates
	// const isUnlimitedTemplates = subscription?.limits?.templateLimit === null;

	const { data: templates, isLoading: isLoadingAll } = useGetTemplatesQuery(); // all templates
	// const { data: selectedTemplatesData, isLoading: isLoadingSelected } = useGetSelectedTemplatesQuery(undefined, {
	// 	skip: isUnlimitedTemplates,
	// });

	const { data: accessibleTemplatesData, isLoading: isLoadingAccessible } = useGetAccessibleTemplatesQuery();

	const accessibleTemplateIds = accessibleTemplatesData?.accessibleTemplateIds;
	const hasFullAccess = accessibleTemplateIds === null;

	// Build a Set of selected template IDs for O(1) lookup
	// const selectedIds = new Set(selectedTemplatesData?.templates?.map((t) => t.id) ?? []);

	// Filter only selected templates
	// const visibleTemplates: iTemplate[] = isUnlimitedTemplates
	// 	? (templates ?? [])
	// 	: (templates ?? []).filter((t) => selectedIds.has(t.id));

	const visibleTemplates: iTemplate[] = hasFullAccess
		? (templates ?? [])
		: (templates?.filter((t) => accessibleTemplateIds?.includes(t.id)) ?? []);

	// const handleSelectTemplate = (template: iTemplate) => {
	// 	if (!canCreate) {
	// 		toast.warning(`Agent limit reached (${used}/${limit}). Please upgrade your subscription plan.`);
	// 		return;
	// 	}
	// 	navigate(pagePaths.aiAgent.initialization(template.id));
	// };

	const handleSelectTemplate = (template: iTemplate) => {
		ensureAgentAccess(() => {
			navigate(pagePaths.aiAgent.initialization(template.id));
		});
	};

	// Combine loaders
	if (isLoadingAll || isLoadingAccessible || isSubscriptionLoading) {
		return (
			<div className="min-h-[400px] flex items-center justify-center">
				<SectionLazyLoader />
			</div>
		);
	}

	// Empty-state if no selected templates
	if (!visibleTemplates.length) {
		return (
			<>
				<div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
					<div className="relative pl-9.5">
						<BackButton />
						<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">
							Start creating AI Agents
						</h2>
					</div>
				</div>
				<div className="min-h-[300px] flex items-center justify-center text-gray-600 dark:text-gray-400">
					No templates selected in your plan. Please select templates from Subscription.
				</div>
			</>
		);
	}

	const renderTemplateIcon = (templateSlug?: string) => {
		switch (templateSlug) {
			case "template-1-chatbot-v2":
			case "template-1-chatbot":
				return <UserCheck size={20} className="text-gray-700 dark:text-gray-200" />;

			case "template-5":
				return <img src="/images/icons/message-chat-circle.svg" alt="" className="h-5 w-5" />;

			case "template-3":
				return <CalendarCheck2 size={20} className="text-gray-700 dark:text-gray-200" />;

			default:
				return <UserCheck size={20} className="text-gray-700 dark:text-gray-200" />;
		}
	};

	// ↓↓↓ where you rendered all templates earlier, render `visibleTemplates` instead of `templates`
	return (
		<>
			<div className="agent-create-header-v2">
				<h2>Build from a Ready-to-Run Framework</h2>
				<span className="sm-txt">
					Start with proven automation frameworks designed around real-world workflows and outcomes.
				</span>
			</div>
			<div className="agent-create-options">
				{visibleTemplates &&
					visibleTemplates?.map((t) => (
						<Fragment key={t.id}>
							<div className="agent-create-colm">
								<div className="agent-border-box">
									<div className="agent-box-c">
										<span className="ico">
											{/* <img src="/images/icons/inbound-icon.svg" alt="" /> */}

											{renderTemplateIcon(t?.slug)}
										</span>
										<h3>{t.name}</h3>
										<span className="desc">{t.description}</span>
										<div className="btns">
											<button
												onClick={() => handleSelectTemplate(t)}
												type="button"
												className="site-btn dark"
											>
												Use Framework
											</button>
										</div>
									</div>

									<div className="integrates-box">
										<span className="integrates">Integrates with</span>
										<div className="integrate-logos">
											<span className="logo-ico">
												<img
													src="/images/icons/hubspot-logo-icon.svg"
													alt=""
													className="h-4.5"
												/>
											</span>
											<span className="logo-ico">
												<img src="/images/icons/salesforce.svg" alt="" className="h-3" />
											</span>
											<span className="logo-ico">
												<img src="/images/icons/zoho.svg" alt="" className="h-3" />
											</span>
											<span className="logo-ico">
												<img
													src="/images/icons/pipedrive-icon.svg"
													alt=""
													className="h-5.5 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
												/>
											</span>
											<span className="logo-ico">
												<img src="/images/icons/slack-icon.svg" alt="" className="h-4.5" />
											</span>
											<span className="logo-ico">
												<img src="/images/icons/drive-icon.svg" alt="" className="h-4.5" />
											</span>
											{/* <button disabled className="site-btn gray-fill xs !p-0 w-6 h-6 !min-h-6">
												<img src="/images/icons/plus-icon.svg" alt="" className="!w-4 !h-auto" />
											</button> */}
										</div>
									</div>
								</div>
							</div>
						</Fragment>
					))}

				<AgentLimitModal
					open={agentLimitModalOpen}
					used={agentLimitUsage.used}
					limit={agentLimitUsage.limit}
					onClose={closeAgentLimitModal}
					onUpgrade={goToAgentUpgrade}
				/>

				{/* <div className="agent-create-colm">
					<div className="agent-border-box coming-soon">
						<div className="agent-box-c">
							<span className="ico">
								<UserCheck size={20} className="text-gray-700 dark:text-gray-200" />
							</span>
							<h3>Coming Soon!</h3>
						</div>

						<div className="integrates-box">
							<span className="integrates">Integrates with</span>
							<div className="integrate-logos">
								<span className="logo-ico">
									<img src="/images/icons/hubspot-logo-icon.svg" alt="" className="h-4.5" />
								</span>
								<span className="logo-ico">
									<img src="/images/icons/salesforce.svg" alt="" className="h-3" />
								</span>
								<span className="logo-ico">
									<img src="/images/icons/zoho.svg" alt="" className="h-3" />
								</span>
								<span className="logo-ico">
									<img
										src="/images/icons/pipedrive-icon.svg"
										alt=""
										className="h-5.5 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
									/>
								</span>
								<span className="logo-ico">
									<img src="/images/icons/slack-icon.svg" alt="" className="h-4.5" />
								</span>
								<span className="logo-ico">
									<img src="/images/icons/drive-icon.svg" alt="" className="h-4.5" />
								</span>
							</div>
						</div>
					</div>
				</div> */}

				{/* <div className="agent-create-colm">
					<div className="agent-border-box coming-soon">
						<div className="agent-box-c">
							<span className="ico">
								<UserCheck size={20} className="text-gray-700 dark:text-gray-200" />
							</span>
							<h3>Coming Soon!</h3>
							<span className="desc w-full">
								<span className="inline-flex w-[90%] h-2.5 bg-gray-200/80 dark:bg-gray-200/10">
									&nbsp;
								</span>
								<span className="inline-flex w-[60%] h-2.5 bg-gray-200/80 dark:bg-gray-200/10">
									&nbsp;
								</span>
							</span>
							<div className="btns !mt-4">
								<button
									type="button"
									className="site-btn border-btn gray w-32 max-w-full !bg-gray-200/70 dark:!bg-gray-200/10 !border-0"
								>
									&nbsp;
								</button>
							</div>
						</div>

						<div className="integrates-box">
							<span className="integrates">Integrates with</span>
							<div className="integrate-logos">
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
								<span className="w-5 h-5 rounded-full bg-gray-200/80 dark:!bg-gray-200/10">&nbsp;</span>
							</div>
						</div>
					</div>
				</div> */}
			</div>
		</>
	);
};

export default AddAiAgentTemplatePage;
