import React from "react";
import {
	Dialog,
	DialogContent,
	// DialogActions,
	// Box,
	// Typography,
	// Button,
	// Paper,
	// Stack,
	// useMediaQuery,
	// useTheme,
	DialogTitle,
} from "@mui/material";

type AgentResponseStyleModalProps = {
	open: boolean;
	onClose: () => void;
	onGetStarted: () => void;
	onSetAgentic: () => void;
	onSetDeterministic: () => void;
};

const AgentStyleModal: React.FC<AgentResponseStyleModalProps> = ({
	open,
	onClose,
	onGetStarted,
	onSetAgentic,
	onSetDeterministic,
}) => {
	// const theme = useTheme();
	// const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

	// Accessibility: link Dialog with the heading via aria-labelledby
	const titleId = "setup-agent-title";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			// maxWidth="md"
			// fullWidth
			aria-labelledby={titleId}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2" id={titleId}>
				Set Your Agent's Response Style <span className="step-text">Steps 1/6</span>
			</DialogTitle>
			{/* Header - use Box instead of DialogTitle to avoid typing mismatch */}

			<DialogContent>
				<div className="canvas-modal-box text-gray-900 !p-0 !border-0 !bg-transparent">
					<span>
						Choose how your AI agent should interact with leads, either respond freely in a natural,
						conversational way or stick to specific questions you define.
					</span>
					<div className="n-border-box">
						<h3>Let's Set Up Your Agent</h3>
						<span className="mt-4">
							Start with a quick guided setup, or jump straight to a specific style if you already know
							your approach.
						</span>
						<button className="site-btn mt-4" onClick={onGetStarted}>
							Get Started
						</button>
					</div>
					<h3 className="w-full my-8 text-center">Or choose your specific style</h3>
					<div className="flex flex-wrap -mx-2.5">
						<div className="flex flex-col p-2.5 w-full sm:w-1/2 md:w-full lg:w-1/2">
							<div className="n-border-box min-h-full">
								<h4>Agentic</h4>
								<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[22px] mt-4">
									An adaptive, context-aware approach that lets your agent adjust naturally to each
									lead.
								</span>
								<span className="inline-flex flex-wrap items-center text-gray-700 dark:text-gray-200 text-[12px] leading-[16px] font-medium bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-[16px] px-4 py-2 min-h-[42px] mt-3">
									Ideal for exploratory or open-ended conversations
								</span>
								<div className="mt-auto">
									<button className="site-btn border-btn gray v2 mt-2" onClick={onSetAgentic}>
										Set as Agentic
									</button>
								</div>
							</div>
						</div>
						<div className="flex flex-col p-2.5 w-full sm:w-1/2 md:w-full lg:w-1/2">
							<div className="n-border-box min-h-full">
								<h4>Deterministic</h4>
								<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[22px] mt-4">
									A structured, rule-based approach for predictable conversations.
								</span>
								<span className="inline-flex flex-wrap items-center text-gray-700 dark:text-gray-200 text-[12px] leading-[16px] font-medium bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-[16px] px-4 py-2 min-h-[42px] mt-3">
									Ideal for regulated or compliance-sensitive workflows
								</span>
								<div className="mt-auto">
									<button className="site-btn border-btn gray v2 mt-2" onClick={onSetDeterministic}>
										Set as Deterministic
									</button>
								</div>
							</div>
						</div>
					</div>
					<div className="flex flex-wrap w-full justify-end mt-8">
						<button type="button" className="site-btn border-btn gray v2" onClick={onClose}>
							Cancel
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default AgentStyleModal;
