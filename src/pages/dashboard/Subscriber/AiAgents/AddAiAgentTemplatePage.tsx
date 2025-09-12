import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import SectionLazyLoader from "@/components/SectionLazyLoader";
import { pagePaths } from "@/configs/pagePaths";
import { useGetTemplatesQuery } from "@/store/api/templateApi";
import { useGetSelectedTemplatesQuery } from "@/store/api/subscriptionApi";
import type { iTemplate } from "@/types/templateTypes";
import BackButton from "@/components/ui/BackButton";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";
import { Fragment } from "react/jsx-runtime";

const AddAiAgentTemplatePage = () => {
	const navigate = useNavigate();
	const { data: templates, isLoading: isLoadingAll } = useGetTemplatesQuery(); // all templates
	const { data: selectedTemplatesData, isLoading: isLoadingSelected } = useGetSelectedTemplatesQuery();

	const { canCreate, used, limit, loading } = useAgentCreationAllowance();

	// Build a Set of selected template IDs for O(1) lookup
	const selectedIds = new Set(selectedTemplatesData?.templates?.map((t) => t.id) ?? []);

	// Filter only selected templates
	const visibleTemplates: iTemplate[] = (templates ?? []).filter((t) => selectedIds.has(t.id));

	const handleSelectTemplate = (template: iTemplate) => {
		if (loading) return;
		if (!canCreate) {
			toast.warning(`Agent limit reached (${used}/${limit}). Please upgrade your subscription plan.`);
			return;
		}
		navigate(pagePaths.aiAgent.initialization(template.id));
	};

	// Combine loaders
	if (isLoadingAll || isLoadingSelected) {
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

	// ↓↓↓ where you rendered all templates earlier, render `visibleTemplates` instead of `templates`
	return (
		<>
			<div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
				<div className="relative pl-9.5">
					<BackButton />
					<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">
						Start creating AI Agents
					</h2>
				</div>
				{/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
			</div>
			<div className="flex flex-wrap items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-2 md:gap-3 lg:gap-4">
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Select Your Agent
				</button>
				<img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Agent Initialization
				</button>
				{/* <img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				{/* PERSONA NODE - HIDDEN */}
				{/* <button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					AI Agent Persona
				</button> */}
				<img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					AI Workflow
				</button>
				<img
					src="/images/icons/arrow-right.svg"
					alt=""
					className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert"
				/>
				<button
					type="button"
					className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Deployment
				</button>
			</div>

			<div className="pt-8">
				<div className="flex flex-wrap -mx-1.25 -my-4">
					{visibleTemplates &&
						visibleTemplates?.map((t) => (
							<Fragment key={t.id}>
								<div className="flex flex-col w-full sm:w-1/2 xl:w-1/3 px-1.25 py-4">
									<div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-4 lg:p-5">
										<div className="flex flex-col items-center relative gap-1 min-h-30 max-w-[280px] mx-auto">
											<h2 className="text-gray-900 dark:text-white text-md md:text-lg font-semibold text-center w-full">
												{" "}
												{t.name}{" "}
											</h2>
											<span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">
												{t.description}
											</span>
											{/* <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div> */}
										</div>
										<div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
										<div className="flex items-center gap-2">
											<button
												onClick={() => handleSelectTemplate(t)}
												type="button"
												className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none"
											>
												Select
											</button>
											{/* <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button> */}
										</div>
									</div>
								</div>
							</Fragment>
						))}
				</div>
			</div>
		</>
	);
};

export default AddAiAgentTemplatePage;
