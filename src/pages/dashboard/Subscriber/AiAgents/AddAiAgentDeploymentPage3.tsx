import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useState } from "react";

import DeploySuccessModal from "./components/DeploySuccessModal";

import { useGetAiAgentQuery, usePublishAiAgentMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi";
import AgentAvatar from "@/components/ai/AgentAvatar";
// import { pagePaths } from "@/configs/pagePaths";

const AddAiAgentDeploymentPage3 = () => {
	const { id } = useParams<{ id: string }>();
	const location = useLocation();
	const flowRunId = (location.state as { flowRunId?: string } | null)?.flowRunId;

	const {
		data: agentInfo,
		isLoading,
		isError,
	} = useGetAiAgentQuery(id!, {
		skip: !id, // skip query if id is undefined
	});
	const isPublished = Boolean(agentInfo?.isPublished);

	const navigate = useNavigate();
	const [publishAiAgent, { isLoading: isPublishing }] = usePublishAiAgentMutation();
	const [isSuccessOpen, setIsSuccessOpen] = useState(false);

	// Fetch nodes to detect selected channel (saved earlier in 'select_channel' node)
	const { data: agentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
	const selectedChannel = agentNodes?.find((n: any) => n?.nodeCatalog?.key === "select_channel")?.config?.nodeData
		?.selectedChannel;

	const handleCreate = async () => {
		if (!id) return;

		const handlePostPublishNavigation = () => {
			if (selectedChannel === "website_chatbot") {
				navigate(pagePaths.aiAgent.addDeployment0(id));
			} else {
				setIsSuccessOpen(true);
			}
		};

		if (isPublished) {
			handlePostPublishNavigation();
			return;
		}

		try {
			await publishAiAgent(id).unwrap();
			handlePostPublishNavigation();
		} catch (err) {
			console.error("Failed to finalize agent", err);
		}
	};

	// const isValidHex = (hex?: string) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex || "");

	/* const getTextColor = (hex?: string) => {
		if (!isValidHex(hex)) return "#ffffff";
		const c = (hex as string).replace("#", "");
		const r = parseInt(c.length === 3 ? c[0] + c[0] : c.slice(0, 2), 16);
		const g = parseInt(c.length === 3 ? c[1] + c[1] : c.slice(2, 4), 16);
		const b = parseInt(c.length === 3 ? c[2] + c[2] : c.slice(4, 6), 16);
		const yiq = (r * 299 + g * 587 + b * 114) / 1000;
		return yiq >= 128 ? "#111827" : "#ffffff";
	}; */

	if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;

	return (
		<>
			<div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
				{/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
			</div>
			{!isLoading && (
				<>
					<div className="flex flex-wrap items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-2 md:gap-3 lg:gap-4">
						<button
							type="button"
							className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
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
							className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
						>
							Deployment
						</button>
					</div>
					<div className="mt-20">
						<div className="flex justify-center">
							{/* <div
								className="d-block w-30 sm:w-41 h-30 sm:h-41 rounded-full border border-1 border-gray-200 overflow-hidden flex items-center justify-center"
								style={
									agentInfo?.profilePic || !isValidHex(agentInfo?.colorCode)
										? undefined
										: {
											backgroundColor: agentInfo?.colorCode!,
											color: getTextColor(agentInfo?.colorCode!),
										}
								}
								aria-label={agentInfo?.name ? `${agentInfo.name} avatar` : "Agent avatar"}
							>
								{agentInfo?.profilePic ? (
									<img
										src={agentInfo.profilePic}
										alt={agentInfo?.name || "Agent"}
										className="w-full h-full object-cover object-top object-center"
									/>
								) : (
									<span className="text-2xl sm:text-3xl font-semibold"></span>
								)}
							</div> */}

							<AgentAvatar
								profilePic={agentInfo?.profilePic}
								colorCode={agentInfo?.colorCode}
								size={200}
							/>
						</div>
						<div className="flex justify-between gap-4 mt-10">
							{/* <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="py-2 px-3 min-h-11 min-w-30 border border-gray-400 text-gray-600 font-semibold hover:bg-gray-300 hover:border-gray-300 hover:text-gray-800 dark:text-gray-400 rounded-[8px] transition cursor-pointer outline-none"
                                >
                                {agentInfo?.template?.name === "ProfilePilot"
                                    ? "Reset"
                                    : "Back"}
                                </button> */}
							<button
								type="button"
								onClick={() => {
									if (agentInfo?.template?.name === "ProfilePilot") {
										const templateId = agentInfo?.template?.id || "";
										// Reset button → navigate with state
										navigate(pagePaths.aiAgent.addWorkflow3(id!, templateId), {
											state: { resetType: "linkedin-reset" },
										});
									} else {
										// Back button case → just go back
										navigate(-1);
									}
								}}
								className="py-2 px-3 min-h-11 min-w-30 border border-gray-400 text-gray-600 font-semibold hover:bg-gray-300 hover:border-gray-300 hover:text-gray-800 dark:text-gray-400 rounded-[8px] transition cursor-pointer outline-none"
							>
								{agentInfo?.template?.name === "ProfilePilot" ? "Reset" : "Back"}
							</button>
							<button
								type="button"
								onClick={handleCreate}
								disabled={isPublishing}
								className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none disabled:opacity-60 disabled:cursor-not-allowed"
							>
								{isPublished ? "Continue" : "Publish Agent"}
							</button>
						</div>
					</div>
				</>
			)}

			<DeploySuccessModal
				open={isSuccessOpen}
				onClose={() => {}}
				onSubmit={() => {
					if (agentInfo?.template?.name === "ProfilePilot" && flowRunId && id) {
						// Deep-link to the run -> nodes view for this agent
						navigate(pagePaths.aiAgent.showRunNodesCard3(flowRunId, id));
						return;
					}

					navigate(pagePaths.aiAgent.list);
				}}
			/>
		</>
	);
};

export default AddAiAgentDeploymentPage3;
