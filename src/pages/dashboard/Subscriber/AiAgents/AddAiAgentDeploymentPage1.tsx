import { useState } from "react";
import { Avatar, TextField } from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import AgentCreatedModal1 from "@/components/AgentCreatedModal1";
import { useGetAiAgentQuery, usePublishAiAgentMutation, useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import AgentAvatar from "@/components/ai/AgentAvatar";

export default function AddAiAgentDeploymentPage1() {
	const { id } = useParams<{ id: string }>();
	const { data: agentInfo, isLoading } = useGetAiAgentQuery(id!, { skip: !id });
	const [publishAiAgent, { isLoading: isPublishing }] = usePublishAiAgentMutation();
	const [isModalOpen, setModalOpen] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const useV2 = location.state?.useV2;

	const [isEditingName, setIsEditingName] = useState(false);
	const [tempName, setTempName] = useState("");
	const [loading, setLoading] = useState(false);
	const [updateAgentName] = useUpdateAiAgentMutation();

	if (isLoading || isPublishing) {
		return (
			// <ThemeProvider theme={theme}>
			// 	{/* <CssBaseline /> */}
			// 	<Container maxWidth="lg" sx={{ pt: 6, pb: 6 }}>
			// 		<Box sx={{ minHeight: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
			// 		</Box>
			// 	</Container>
			// </ThemeProvider>
			<div className="min-h-[400px] flex items-center justify-center">
				<SectionLazyLoader />
			</div>
		);
	}

	const handleLaunch = async () => {
		if (!id) return;
		// if already published -> just open modal
		if (agentInfo?.isPublished) {
			setModalOpen(true);
			return;
		}
		try {
			await publishAiAgent(id).unwrap();
			// after publish:
			// you can route based on selectedChannel or simply open modal
			// for Inbound Lead Qualifier we open AgentCreatedModal1
			setModalOpen(true);
		} catch (e) {
			console.error("publish failed", e);
			// you can show toast here (project uses react-toastify elsewhere)
		}
	};

	return (
		<div className="text-gray-900 dark:text-white">
			{/* <ThemeProvider theme={theme}> */}
			{/* <CssBaseline /> */}
			{/* <Container> */}
			{/* ... step pills and layout unchanged ... */}

			{/* Step row */}
			{/* <Box sx={{ mb: 4, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
					<StepPill label="1. Template" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="2. Details" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="3. Configure" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="4. Review" active />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="5. Launch" />
				</Box> */}
			<div className="agentCreate-steps mt-0 !mb-7">
				{["1. Template", "2. Details", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
					<div key={index} className="step-btnset">
						<span className={`step-btn ${index === 3 ? "active" : ""}`}>
							{index < 3 && <img src="/images/icons/check-circle.svg" alt="" className="step-check" />}
							{step}
						</span>
						{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
					</div>
				))}
			</div>

			<h2 className="text-[20px] sm:text-[24px] leading-[28px] sm:leading-[30px] text-center mb-6">
				Your automation is ready to review
			</h2>

			<div className="flex flex-wrap">
				{/* Left card */}
				<div className="flex flex-col items-center w-full lg:w-1/2 lg:px-6 pb-10 lg:pb-0 text-center">
					{/* <Avatar
						className="new-user-circle !text-[36px] !font-semibold !w-[122px] !h-[122px] !bg-[var(--warning-300)]"
						alt="LQ"
					>
						IL
					</Avatar> */}
					<AgentAvatar
						name={agentInfo?.name}
						profilePic={agentInfo?.profilePic}
						colorCode={agentInfo?.colorCode}
						size={122}
						className="new-user-circle !text-[36px] !font-semibold"
					/>
					{/* <h2 className="text-[24px] leading-[30px] font-semibold mt-5">
						Inbound Lead Qualifier
						<button className="icon-btn">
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
											<img src="/images/icons/check-circle.svg" alt="" className="default" />
										)}
									</button>

									<button className="icon-btn md" onClick={() => setIsEditingName(false)}>
										<img src="/images/icons/cross-circle.svg" alt="" className="default" />
									</button>
								</div>
							</div>
						) : (
							<>
								{agentInfo?.name}
								<button
									className="icon-btn ml-1"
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
						With Qualification Studio, your agent will automatically qualify inbound leads with scoring
						rules and update your customer database in real time.
					</span>
					<button onClick={() => navigate(-1)} className="site-btn border-btn gray md mt-5">
						Continue configuring
					</button>
					<button className="site-btn md mt-4" onClick={handleLaunch}>
						Launch Qualification Studio
					</button>
				</div>

				{/* Right preview */}
				<div className="flex flex-col w-full lg:w-1/2">
					<div className="n-border-box !mt-0">
						<span className="text-[18px] lg:text-[20px] leading-[22px] lg:leading-[24px] font-semibold w-full text-left mb-6">
							Preview your qualifier
						</span>
						<div className="ai-chat-container">
							<div className="chat-list justify-end">
								<div className="message-area">
									<div className="message-top">
										<span className="nm ai-nm">Customer</span>
										<span className="time">Friday 2:20pm</span>
									</div>
									<div className="message-box">
										Hi there! I found your company on LinkedIn and wanted to learn more about your
										services.
									</div>
								</div>
							</div>

							<div className="chat-list justify-start pl-14">
								<Avatar sx={{ width: 40, height: 40 }} className="chat-avatar bg left-0">
									LQ
								</Avatar>
								<span className="nm sm-view">Customer</span>
								<span className="time self-center ml-auto sm:!hidden">Friday 2:20pm</span>
								<div className="message-area mt-2 sm:mt-0">
									<div className="message-top !hidden sm:!flex">
										<span className="nm ai-nm">Customer</span>
										<span className="time">Friday 2:20pm</span>
									</div>
									<div className="message-box ai">
										Hi! 👋 Great to meet you — I can help with that. Can I ask a few quick questions
										to better understand your needs?
									</div>
								</div>
							</div>
						</div>

						<div className="w-full relative mt-6">
							<TextField
								placeholder="Send a message"
								// variant="filled"
								// size="small"
								// fullWidth
								// InputProps={{
								// 	disableUnderline: true,
								// 	sx: {
								// 		bgcolor: "rgba(255,255,255,0.02)",
								// 		borderRadius: 1.5,
								// 		"& .MuiFilledInput-input": { py: "10px" },
								// 	},
								// }}
								inputProps={{ "aria-label": "Send a message" }}
								fullWidth
								multiline
								minRows={2}
								size="small"
								variant="outlined"
								className="[&>.MuiInputBase-root]:!pb-13.5"
								disabled
							/>
							<button
								// color="primary"
								// sx={{
								// 	bgcolor: "primary.main",
								// 	"&:hover": { bgcolor: "primary.dark" },
								// 	color: "white",
								// 	width: 44,
								// 	height: 44,
								// }}
								// aria-label="send"
								disabled
								className="site-btn sm absolute bottom-2 right-2"
							>
								Send
							</button>
						</div>
					</div>
				</div>
			</div>
			{/* </Container> */}

			<AgentCreatedModal1 open={isModalOpen} onClose={() => setModalOpen(false)} useV2={useV2} />
			{/* </ThemeProvider> */}
		</div>
	);
}
