import { Dialog, DialogContent } from "@mui/material";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";

interface DeploySuccessModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: () => void;
}

const DeploySuccessModal: FC<DeploySuccessModalProps> = ({ open, onClose, onSubmit }) => {
	const navigate = useNavigate();
	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "598px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent>
				<div className="flex justify-center">
					<div className="py-6 max-w-100">
						<div className="flex justify-center">
							<img src="/images/icons/rocket-icon.svg" alt="" className="w-12.5 h-auto" />
						</div>
						<h2 className="text-gray-900 dark:text-white text-lg text-center font-semibold mt-3">
							Your AI Agent is up and running!
						</h2>
						<span className="block w-full text-[#717680] dark:text-gray-200 text-[16px] leading-[24px] text-center font-sm mt-4">
							{/* It was in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and
							more with desktop publishing software like Aldus PageMaker including versions of Lorem
							Ipsum. */}
							Many teams save hours and costs with automation. We can't wait to see how yours performs!
						</span>
						<div className="flex flex-wrap justify-center gap-4 mt-8">
							<button className="site-btn md w-full sm:w-auto" onClick={onSubmit}>
								View My Agents
							</button>
							<button
								className="site-btn border-btn md gray w-full sm:w-auto"
								onClick={() => navigate("/dashboard/ai-agents/add")}
							>
								Create Another Agent
							</button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default DeploySuccessModal;
