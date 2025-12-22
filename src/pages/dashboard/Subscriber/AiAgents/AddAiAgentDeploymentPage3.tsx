import { useNavigate, useParams } from "react-router-dom";
// import { useState } from "react";

// import DeploySuccessModal from "./components/DeploySuccessModal";

import { useState } from "react";

import { useGetAiAgentQuery, usePublishAiAgentMutation, useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi";
import AgentAvatar from "@/components/ai/AgentAvatar";
import ProfilePilotSuccessPage from "./ProfilePilotSuccessPage";
// import { template } from "lodash";
// import { pagePaths } from "@/configs/pagePaths";

const AddAiAgentDeploymentPage3 = () => {
	const { id } = useParams<{ id: string }>();
	// const location = useLocation();
	// const flowRunId = (location.state as { flowRunId?: string } | null)?.flowRunId;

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
	// const [isSuccessOpen, setIsSuccessOpen] = useState(false);

	const [isEditingName, setIsEditingName] = useState(false);
	const [tempName, setTempName] = useState("");
	const [loading, setLoading] = useState(false);
	const [updateAgentName] = useUpdateAiAgentMutation();

	// Fetch nodes to detect selected channel (saved earlier in 'select_channel' node)
	const { data: agentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
	const selectedChannel = agentNodes?.find((n: any) => n?.nodeCatalog?.key === "select_channel")?.config?.nodeData
		?.selectedChannel;

	const handleCreate = async () => {
		if (!id) return;

		const handlePostPublishNavigation = () => {
			if (selectedChannel === "website_chatbot") {
				navigate(pagePaths.aiAgent.deploy("add", 0, id));
			} else {
				// ⬇️ redirect to My Agents WITH modal flag
				navigate(pagePaths.aiAgent.list, {
					state: { showSuccessModal: true, agentId: id },
				});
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

	if (isError) return <div className="p-8 text-red-600">Failed to load agents.</div>;

	return (
		<>
			{/* <div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
				
			</div> */}
			{!isLoading && (
				<>
					{agentInfo?.template?.name === "Intelligent Meeting Preparation" ? (
						<ProfilePilotSuccessPage agentInfo={agentInfo} />
					) : (
						<>
							{/* --- Stepper Navigation --- */}
							<div className="agentCreate-steps">
								{["1. Template", "2. Setup", "3. Configure", "4. Review", "5. Launch"].map(
									(step, index) => (
										<div key={index} className="step-btnset">
											<span className={`step-btn ${index === 4 ? "active" : ""}`}>
												{index < 4 && (
													<img
														src="/images/icons/check-circle.svg"
														alt=""
														className="step-check"
													/>
												)}
												{step}
											</span>
											{index < 4 && (
												<img
													src="/images/icons/arrow-right.svg"
													alt=""
													className="step-arrow"
												/>
											)}
										</div>
									)
								)}
							</div>
							<div className="agent-create-form flex flex-col items-center text-gray-900 dark:text-white text-center">
								<h2 className="text-[24px] leading-[30px] text-center mb-6">
									Your automation is ready to launch
								</h2>
								<AgentAvatar
									name={agentInfo?.name}
									profilePic={agentInfo?.profilePic}
									colorCode={agentInfo?.colorCode}
									size={122}
									className="new-user-circle !text-[36px] !font-semibold"
								/>
								{/* <h2 className="text-[24px] leading-[30px] font-semibold mt-5">
							{agentInfo?.name}
							<button 
								className="icon-btn"
								onClick={() => {
									setTempName(agentInfo?.name || "");
									setIsEditingName(true);
								}}
							>
								<img src="/images/icons/edit-icon-2.svg" alt="" />
							</button>
						</h2> */}
								<h2 className="text-[24px] leading-[30px] font-semibold mt-5">
									{isEditingName ? (
										<div className="flex items-center gap-1">
											<input
												value={tempName}
												onChange={(e) => setTempName(e.target.value)}
												className="w-full py-2 px-3 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--brand-500)] focus:border-[var(--brand-500)] disabled:opacity-50 disabled:cursor-not-allowed"
												maxLength={50}
											/>

											<div className="inline-flex ml-auto">
												<button
													className="icon-btn md"
													disabled={loading}
													onClick={async () => {
														if (!tempName.trim() || tempName.trim().length < 3) return;

														setLoading(true);

														await updateAgentName({
															id: id!,
															changes: { name: tempName.trim() },
														});

														setLoading(false);
														setIsEditingName(false);
													}}
												>
													{loading ? (
														<>
															<div className="loader-spinner border-3 border-t-transparent w-5 h-5 rounded-full animate-spin border-[var(--success-500)]"></div>
														</>
													) : (
														<img
															src="/images/icons/check-circle.svg"
															alt=""
															className="default"
														/>
													)}
												</button>

												<button className="icon-btn md" onClick={() => setIsEditingName(false)}>
													<img
														src="/images/icons/cross-circle.svg"
														alt=""
														className="default"
													/>
												</button>
											</div>
										</div>
									) : (
										<>
											{agentInfo?.name}
											<button
												className="icon-btn"
												onClick={() => {
													setTempName(agentInfo?.name || "");
													setIsEditingName(true);
												}}
											>
												<img src="/images/icons/edit-icon-2.svg" alt="" />
											</button>
										</>
									)}
								</h2>

								<h3 className="text-[20px] leading-[26px] mt-4">{agentInfo?.template?.name}</h3>
								<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px] mt-4">
									With Advanced Support Flow, your new agent will automatically reply to incoming
									support queries and escalating requests you deem worthy of escalation.
								</span>
								<button
									type="button"
									className="site-btn border-btn gray mt-5"
									onClick={() => {
										if (agentInfo?.template?.name === "Intelligent Meeting Preparation") {
											const templateId = agentInfo?.template?.id || "";
											// Reset button → navigate with state
											navigate(pagePaths.aiAgent.workflow("add", 3, id!, templateId), {
												state: { resetType: "linkedin-reset" },
											});
										} else {
											// Back button case → just go back
											// navigate(-1);
											navigate(-1);
										}
									}}
								>
									{agentInfo?.template?.name === "Intelligent Meeting Preparation"
										? "Reset"
										: "Continue Customizing"}
								</button>
								<div className="flex justify-center mt-12 w-full">
									<button
										type="button"
										className="site-btn lg w-full"
										onClick={handleCreate}
										disabled={isPublishing}
									>
										{isPublished ? "Launch Website Support" : "Launch Website Support"}
									</button>
								</div>
							</div>
						</>
					)}
				</>
			)}
		</>
	);
};

export default AddAiAgentDeploymentPage3;
