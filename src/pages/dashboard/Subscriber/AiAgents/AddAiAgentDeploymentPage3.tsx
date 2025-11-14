import { useNavigate, useParams } from "react-router-dom";
// import { useState } from "react";

// import DeploySuccessModal from "./components/DeploySuccessModal";

import { useState } from "react";

import { useGetAiAgentQuery, usePublishAiAgentMutation, useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import { pagePaths } from "@/configs/pagePaths";
import { useGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi";
import AgentAvatar from "@/components/ai/AgentAvatar";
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
	const [updateAgentName] = useUpdateAiAgentMutation();

	// Fetch nodes to detect selected channel (saved earlier in 'select_channel' node)
	const { data: agentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
	const selectedChannel = agentNodes?.find((n: any) => n?.nodeCatalog?.key === "select_channel")?.config?.nodeData
		?.selectedChannel;

	// const handleCreate = async () => {
	// 	if (!id) return;

	// 	const handlePostPublishNavigation = () => {
	// 		if (selectedChannel === "website_chatbot") {
	// 			navigate(pagePaths.aiAgent.addDeployment1(id));
	// 		} else {
	// 			setIsSuccessOpen(true);
	// 		}
	// 	};

	// 	if (isPublished) {
	// 		handlePostPublishNavigation();
	// 		return;
	// 	}

	// 	try {
	// 		await publishAiAgent(id).unwrap();
	// 		handlePostPublishNavigation();
	// 	} catch (err) {
	// 		console.error("Failed to finalize agent", err);
	// 	}
	// };

	const handleCreate = async () => {
		if (!id) return;

		const handlePostPublishNavigation = () => {
			if (selectedChannel === "website_chatbot") {
				navigate(pagePaths.aiAgent.addDeployment0(id));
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
			{/* <div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
				
			</div> */}
			{!isLoading && (
				<>
					{/* --- Stepper Navigation --- */}
					<div className="agentCreate-steps">
						{["1. Template", "2. Setup", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
							<div key={index} className="step-btnset">
								<span className={`step-btn ${index === 4 ? "active" : ""}`}>
									{index < 4 && (
										<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
									)}
									{step}
								</span>
								{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
							</div>
						))}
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
								<div className="flex items-center gap-2">
									<input
										value={tempName}
										onChange={(e) => setTempName(e.target.value)}
										className="border px-3 py-1 rounded-md text-black"
										maxLength={50}
									/>

									<button
										className="site-btn border-btn gray px-3 py-1"
										onClick={async () => {
											if (!tempName.trim() || tempName.trim().length < 3) return;

											await updateAgentName({
												id: id!,
												changes: { name: tempName.trim() },
											});

											setIsEditingName(false);
										}}
									>
										Save
									</button>

									<button
										className="site-btn border-btn red px-3 py-1"
										onClick={() => setIsEditingName(false)}
									>
										Cancel
									</button>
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
							With Support Flow, your new agent will automatically reply to incoming support queries and
							escalating requests you deem worthy of escalation.
						</span>
						<button
							type="button"
							className="site-btn border-btn gray mt-5"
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
						>
							{agentInfo?.template?.name === "ProfilePilot" ? "Reset" : "Continue Customizing"}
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
						{/* <div className="flex justify-center">
							<div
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
							</div>
							
						</div> */}
					</div>
				</>
			)}

			{/* <DeploySuccessModal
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
			/> */}
		</>
	);
};

export default AddAiAgentDeploymentPage3;
