// import AgentAvatar from "@/components/ai/AgentAvatar";
import { useNavigate } from "react-router-dom";

import { pagePaths } from "@/configs/pagePaths";

// interface Props {
// 	agentInfo: any;
// }

// const ProfilePilotSuccessPage = ({ agentInfo }: Props) => {
const ProfilePilotSuccessPage = () => {
	const navigate = useNavigate();
	// console.log(agentInfo);
	return (
		<div className="flex flex-col items-center text-center mt-10">
			<div className="agentCreate-steps mb-10">
				{["1. Select Your Agent", "2. Select Template", "3. Configure & Review", "4. Success"].map(
					(step, index) => (
						<div key={index} className="step-btnset">
							<span className={`step-btn ${index === 3 ? "active" : ""}`}>
								{index < 3 && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < 3 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
						</div>
					)
				)}
			</div>

			<h2 className="text-[22px] md:text-[24px] font-semibold">
				Your Sales Intelligence Flow is up and running Successfully!
			</h2>

			<p className="text-gray-600 dark:text-gray-300 text-[15px] md:text-[16px] mt-2 max-w-xl">
				Many teams save hours and costs with automation. We can’t wait to see how yours performs!
			</p>

			{/* <div className="flex gap-3 mt-10">
                <AgentAvatar
                    name={agentInfo?.name}
                    profilePic={agentInfo?.profilePic}
                    colorCode={agentInfo?.colorCode}
                    size={60}
                />
            </div> */}

			<div className="flex flex-wrap justify-center gap-4 mt-10">
				<button onClick={() => navigate(pagePaths.aiAgent.list)} className="site-btn">
					View My Agents
				</button>

				<button onClick={() => navigate(pagePaths.aiAgent.add)} className="site-btn border-btn">
					Create Another Agent
				</button>
			</div>
		</div>
	);
};

export default ProfilePilotSuccessPage;
