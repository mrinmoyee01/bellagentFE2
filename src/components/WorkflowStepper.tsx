import type { FC } from "react";

interface WorkflowStepperProps {
	steps: string[];
	currentStepIndex: number;
	className?: string;
}

const WorkflowStepper: FC<WorkflowStepperProps> = ({ steps, currentStepIndex, className = "" }) => {
	return (
		<div className={`agentCreate-steps ${className}`}>
			{steps.map((step, index) => {
				const isCompleted = index < currentStepIndex;
				const isActive = index === currentStepIndex;

				return (
					<div key={step} className="step-btnset">
						<span className={`step-btn ${isActive ? "active" : ""}`}>
							{isCompleted && <img src="/images/icons/check-circle.svg" alt="" className="step-check" />}
							{step}
						</span>
						{index < steps.length - 1 && (
							<img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />
						)}
					</div>
				);
			})}
		</div>
	);
};

export default WorkflowStepper;
