import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: () => void;
	onSaveForLater?: () => void;
};

const steps = ["1. Industry", "2. Customer", "3. Qualifications", "4. Questions", "5. Knowledge"];

const fallbackQuestions = [
	{
		title: "1. Problem or Need Clarification",
		text: "“What specific challenge in your commercial real estate operations are you trying to address?”",
	},
	{
		title: "2. Role and Authority Check",
		text: "“Who is typically responsible for deciding on solutions related to operational or brokerage improvements?”",
	},
	{
		title: "3. Budget or Timing Insight",
		text: "“Is there a particular budget range or timeline you are working with as you consider this?”",
	},
	{
		title: "4. Use Case or Goal Clarification",
		text: "“What outcome would you ideally like to achieve if you moved forward with a new approach?”",
	},
];

const MessageShell = ({ children, user }: { children: React.ReactNode; user?: boolean }) => (
	<div className="flex w-full">
		{!user && (
			<div className="h-8 w-8 mr-2 rounded-full bg-white shadow-inner flex items-center justify-center">
				<img src="/images/bellagent-logo-icon2.svg" alt="Bellagent" className="h-5 w-5" />
			</div>
		)}
		<div className="flex-1">
			{!user && <p className="mb-1 text-xs font-semibold text-gray-600">Bellagent</p>}
			{children}
		</div>
	</div>
);

const UserInline = ({ text }: { text: string }) => (
	<div className="w-full space-y-1">
		<p className="text-xs font-semibold text-gray-600">You</p>
		<input
			readOnly
			value={text}
			className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800"
		/>
	</div>
);

const KnowledgeIntro = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					Thank you for confirming your qualification questions. We will now build your{" "}
					<strong>Knowledge Hub</strong> and define how your agent should behave when it does not have enough
					information to respond confidently.
				</p>
				<p>
					Your <strong>Knowledge Hub</strong> is where you can add the content your agent should rely on
					during conversations. This can include written material such as FAQs, service descriptions, internal
					scripts, or objection handling notes. You may also upload PDFs, slide decks or implementation
					documents, as well as links to pages on your public website. I will use this information to provide
					accurate, consistent and on-brand responses.
				</p>
				<p>Would you like to upload your first document?</p>
			</div>
		</MessageShell>
	</div>
);

const UploadCard = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6 w-full">
				<p>Great. Please upload your first document.</p>
				<div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
					<div className="flex items-center gap-3 text-sm text-gray-900">
						<img src="/images/icons/pdf-icon.svg" alt="pdf" className="h-6 w-6" />
						<div className="flex-1">
							<p>Commercial Real Estate Service Overview.pdf</p>
							<p className="text-xs text-gray-600">200 KB of 200 KB</p>
						</div>
						<span className="text-xs font-semibold text-emerald-600">Complete</span>
					</div>
					<div className="mt-2 h-2 rounded-full bg-gray-200">
						<div className="h-2 w-full rounded-full bg-indigo-600" />
					</div>
				</div>
				<p>
					Thank you. I have added this document to your Knowledge Hub. Would you like to include any
					additional files or links before we proceed? You can add more documents or provide website URLs that
					reflect your services.
				</p>
			</div>
		</MessageShell>
	</div>
);

const ControllerExplain = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					Great. Your Knowledge Hub now includes your uploaded document and your website. When answering
					questions, I will rely on this content first, then reference your ideal customer profile and
					qualification questions as needed. I will only improvise when I can do so while remaining aligned
					with your rules and messaging.
				</p>
				<p>Next, let’s define how much control you want your agent to have when responding.</p>
				<p>
					You can decide whether the agent responds freely or operates with more structured guardrails. This
					is controlled through a setting called Controller Mode.
				</p>
				<p className="font-semibold">Controller OFF:</p>
				<p>I can answer more freely, ask clarifying questions and state when I am not certain.</p>
				<p className="font-semibold">Controller ON:</p>
				<p>
					If I cannot answer confidently using your Knowledge Hub, I will stop freeform replies and switch
					into a structured rescue sequence. This sequence contains up to four deterministic questions
					selected from your approved question set. These questions typically clarify:
				</p>
				<ul className="list-disc pl-5 space-y-1">
					<li>The prospect’s problem or need</li>
					<li>Their role or authority</li>
					<li>Their budget or timing</li>
					<li>Their intended use case or goal</li>
				</ul>
				<p>
					After these questions, I will always conclude with a clear next step: offering your meeting link if
					they appear qualified, sharing a helpful resource or politely ending the conversation if they are
					not a good fit.
				</p>
				<p>All fallback questions can be edited, since they come directly from your master question list.</p>
				<p>Would you like to turn Controller Mode on or off?</p>
			</div>
		</MessageShell>
	</div>
);

const FallbackSet = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					Controller Mode is now on. When I cannot answer confidently using your Knowledge Hub, I will stop
					freeform responses and shift into a short, structured rescue flow. This fallback sequence pulls only
					from your approved question set and allows you to maintain full control over how the agent handles
					uncertainty.
				</p>
				<p>
					To finalize this behavior, I will show you the four fallback questions I intend to use. Each one is
					editable.
				</p>
				<p>Here is your default fallback set.</p>
				{fallbackQuestions.map((item) => (
					<div key={item.title} className="space-y-1">
						<p className="font-semibold">{item.title}</p>
						<div className="rounded-lg bg-white px-3 py-3 shadow-sm text-sm text-gray-900">{item.text}</div>
					</div>
				))}
				<div className="rounded-md bg-white/70 text-center text-xs text-gray-600 px-3 py-2">
					Save and continue
				</div>
			</div>
		</MessageShell>
	</div>
);

const ConfirmationList = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					I have saved your updates. Before we proceed, I want to confirm the elements completed in this step:
				</p>
				<ol className="list-decimal pl-5 space-y-2">
					<li>
						Knowledge Hub
						<ul className="list-disc pl-5 space-y-1">
							<li>
								You provided your <strong>service overview PDF and your website</strong>, and both have
								been added as primary reference sources for future responses.
							</li>
						</ul>
					</li>
					<li>
						Controller Mode
						<ul className="list-disc pl-5 space-y-1">
							<li>
								You selected <strong>Controller Mode ON.</strong> This ensures the agent will pause
								freeform responses when uncertain and rely on structured guidance.
							</li>
						</ul>
					</li>
					<li>
						Fallback Questions
						<ul className="list-disc pl-5 space-y-1">
							<li>
								You reviewed and finalized the four deterministic fallback questions that will be used
								when the agent requires clarification.
							</li>
						</ul>
					</li>
				</ol>
				<p>Please confirm that everything listed above is correct.</p>
			</div>
		</MessageShell>
	</div>
);

const FinalWrap = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					That completes your instruction setup. Your agent now has a clear understanding of your ideal
					customer profile, qualification framework, question script, knowledge sources and fallback behavior.
					These elements form the foundation for consistent, accurate and controlled lead qualification.
				</p>
				<p>
					We will now move to the next part of your setup, where you will connect your CRM so qualified leads,
					notes, scores and bookings can be stored and managed without anything slipping through the cracks.
				</p>
				<p>Please let me know when you are ready to continue.</p>
			</div>
		</MessageShell>
	</div>
);

export const DeterministicStep5: React.FC<DeterministConversationModalProps> = ({
	open,
	onClose,
	onNextStep,
	onSaveForLater,
}) => {
	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") return;
				onClose();
			}}
			disableEscapeKeyDown
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1060px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex items-center justify-between">
				<div className="flex flex-col gap-1">
					<p className="text-lg font-semibold text-gray-900">Instruct Agent</p>
					<p className="text-sm text-gray-600">Follow the steps below to configure your agent</p>
				</div>
				<IconButton onClick={onClose} size="small" aria-label="Close">
					<CloseIcon fontSize="small" />
				</IconButton>
			</DialogTitle>
			<DialogContent className="space-y-5">
				<div className="agentCreate-steps mt-1 !mb-0">
					{steps.map((step, index) => (
						<div key={step} className="step-btnset">
							<span className={`step-btn ${index === 4 ? "active" : ""}`}>
								{index < 4 && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < steps.length - 1 && (
								<img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />
							)}
						</div>
					))}
				</div>

				<div className="n-border-box">
					<div className="space-y-4">
						<KnowledgeIntro />
						<UserInline text="Yes, I will upload a PDF." />
						<UploadCard />
						<MessageShell>
							<div className="space-y-3 text-sm text-gray-900 leading-6">
								<p>
									Understood. I will include the content from
									https://www.horizoncommercialpartners.com in your Knowledge Hub and use it as a
									reference point for future responses.
								</p>
								<p>Would you like to add anything else before we continue?</p>
							</div>
						</MessageShell>
						<UserInline text="No, that is all." />
						<ControllerExplain />
						<UserInline text="Let’s turn it on." />
						<FallbackSet />
						<UserInline text="Save and continue" />
						<ConfirmationList />
						<UserInline text="Yes, everything looks correct." />
						<FinalWrap />
					</div>

					<div className="text-center text-sm text-gray-800 mt-6">
						You’ve completed the Instruct AI setup. Next, you can configure how lead details will be stored
						and synced in the Connect Database node.
					</div>
					<div className="mt-3 flex flex-col items-stretch gap-3">
						<button type="button" className="site-btn w-full" onClick={onNextStep}>
							Complete Instruct Agent Setup
						</button>
						<div className="flex flex-wrap justify-between gap-3">
							<button type="button" className="site-btn border-btn gray" onClick={onClose}>
								Previous step
							</button>
							<button type="button" className="site-btn border-btn gray v2" onClick={onSaveForLater}>
								Save for later
							</button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
