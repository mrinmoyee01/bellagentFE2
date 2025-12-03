import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

type OutputStepProps = {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onSaveForLater?: () => void;
};

const steps = ["1. Industry", "2. Customer", "3. Qualifications", "4. Questions", "5. Knowledge"];

type DraftSet = {
	title: string;
	primary: string[];
	follow: string;
	progress: string;
};

const draftSets: DraftSet[] = [
	{
		title: "1. Business Need and Fit",
		primary: [
			"What specific challenge in your commercial real estate operations are you looking to improve right now?",
			"How are you currently handling this issue across your team or portfolio?",
		],
		follow: "What is the biggest friction point in your current process?",
		progress: "Save and review next question (2/8)",
	},
	{
		title: "2. Stakeholder Influence and Decision Power",
		primary: [
			"Who would typically be involved in deciding on a solution like this within your team?",
			"Is the person you are speaking on behalf of a decision maker or someone who influences the decision?",
		],
		follow: "Is there someone internally who would champion an operational improvement initiative?",
		progress: "Save and review next question (3/8)",
	},
	{
		title: "3. Budget and Financial Readiness",
		primary: [
			"Do you have a defined budget range for improving operational efficiency or deal flow this year?",
			"How flexible is your team when it comes to allocating funds toward workflow improvements?",
		],
		follow: "If a solution delivered meaningful efficiency gains, would budget be a constraint?",
		progress: "Save and review next question (4/8)",
	},
	{
		title: "4. Regulatory or Compliance Alignment",
		primary: [
			"Are there any zoning or compliance constraints that could affect your ability to adopt a new approach?",
			"Does your team follow any specific legal review or approval processes that we should consider?",
		],
		follow: "Are there any regulatory factors that have slowed previous initiatives?",
		progress: "Save and review next question (5/8)",
	},
	{
		title: "5. Operational Feasibility",
		primary: [
			"How large is your active portfolio or current transaction pipeline?",
			"How structured is your team’s internal process for managing deals or client interactions?",
		],
		follow: "What would need to be true internally for you to adopt a new operational workflow?",
		progress: "Save and review next question (6/8)",
	},
	{
		title: "6. Competitive Landscape Position",
		primary: [
			"Are you currently working with any service providers offering similar capabilities?",
			"What has been your experience with those providers so far?",
		],
		follow: "Is there anything missing from your current solution that you would like to improve?",
		progress: "Save and review next question (7/8)",
	},
	{
		title: "7. Timing and Priority Level",
		primary: [
			"When are you hoping to evaluate or implement a solution for operational improvements?",
			"Is this initiative viewed as a priority for the upcoming quarter or more of a long-term exploration?",
		],
		follow: "What is driving your timeline for considering a change?",
		progress: "Save and review next question (8/8)",
	},
	{
		title: "8. Relationship Strength and Access",
		primary: [
			"Who on your team is best positioned to discuss this opportunity in more depth?",
			"How familiar are you with our approach to improving brokerage and operational workflows?",
		],
		follow: "Would it be helpful for us to walk through a real example based on a recent deal cycle?",
		progress: "Save and review all questions",
	},
];

const consolidatedSets = [
	{
		title: "1. Business Need and Fit",
		primary: [
			"What specific challenge in your commercial real estate operations are you looking to improve right now?",
			"How are you currently handling this issue across your team or portfolio?",
		],
		follow: "What is the biggest friction point in your current process?",
		edit: "Edit questions set 1",
	},
	{
		title: "2. Stakeholder Influence and Decision Power",
		primary: [
			"Who would typically be involved in deciding on a solution like this within your team?",
			"Is the person you are speaking on behalf of a decision maker or someone who influences the decision?",
		],
		follow: "Is there someone internally who would champion an operational improvement initiative?",
		edit: "Edit questions set 2",
	},
	{
		title: "3. Budget and Financial Readiness",
		primary: [
			"Do you have a defined budget range for improving operational efficiency or deal flow this year?",
			"How flexible is your team when it comes to allocating funds toward workflow improvements?",
		],
		follow: "If a solution delivered meaningful efficiency gains, would budget be a constraint?",
		edit: "Edit questions set 3",
	},
	{
		title: "4. Regulatory or Compliance Alignment",
		primary: [
			"Are there any zoning or compliance constraints that could affect your ability to adopt a new approach?",
			"Does your team follow any specific legal review or approval processes that we should consider?",
		],
		follow: "Are there any regulatory factors that have slowed previous initiatives?",
		edit: "Edit questions set 4",
	},
	{
		title: "5. Operational Feasibility",
		primary: [
			"How large is your active portfolio or current transaction pipeline?",
			"How structured is your team’s internal process for managing deals or client interactions?",
		],
		follow: "What would need to be true internally for you to adopt a new operational workflow?",
		edit: "Edit questions set 5",
	},
	{
		title: "6. Competitive Landscape Position",
		primary: [
			"Are you currently working with any service providers offering similar capabilities?",
			"What has been your experience with those providers so far?",
		],
		follow: "Is there anything missing from your current solution that you would like to improve?",
		edit: "Edit questions set 6",
	},
	{
		title: "7. Timing and Priority Level",
		primary: [
			"When are you hoping to evaluate or implement a solution for operational improvements?",
			"Is this initiative viewed as a priority for the upcoming quarter or more of a long-term exploration?",
		],
		follow: "What is driving your timeline for considering a change?",
		edit: "Edit questions set 7",
	},
	{
		title: "8. Relationship Strength and Access",
		primary: [
			"Who on your team is best positioned to discuss this opportunity in more depth?",
			"How familiar are you with our approach to improving brokerage and operational workflows?",
		],
		follow: "Would it be helpful for us to walk through a real example based on a recent deal cycle?",
		edit: "Edit questions set 8",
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

const QuestionCard = ({ text }: { text: string }) => (
	<div className="relative rounded-lg bg-white px-3 py-3 shadow-sm text-sm text-gray-900">
		{text}
		<div className="absolute right-3 top-3 text-gray-400">×</div>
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

const ReviewList = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					You have now reviewed and adjusted the qualification questions for each of the eight factors. Before
					we continue, I want to provide a consolidated view of the full question bank so you can validate
					everything at a high level. This will be the master script your agent uses when speaking with
					prospective clients.
				</p>
				<p>Please review the full set below. You may reply to edit any section, if you’d like.</p>
				{consolidatedSets.map((set, idx) => (
					<div key={set.title} className="space-y-2">
						<p className="font-semibold text-gray-900">
							{idx + 1}. {set.title}
						</p>
						<p className="font-semibold text-gray-800">Primary Questions:</p>
						<ol className="list-decimal pl-6 space-y-1 text-sm text-gray-900">
							{set.primary.map((q) => (
								<li key={q}>{q}</li>
							))}
						</ol>
						<p className="font-semibold text-gray-800">Follow-Up Variant:</p>
						<p className="text-sm text-gray-900">{set.follow}</p>
						<button className="site-btn border-btn gray text-xs px-3 py-1 w-fit">{set.edit}</button>
					</div>
				))}
				<div className="rounded-md bg-white/70 text-center text-xs text-gray-600 px-3 py-2">Save questions</div>
			</div>
		</MessageShell>
	</div>
);

const FinalMessage = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-sm text-gray-900 leading-6">
				<p>
					Excellent. I have saved this as your master question set. These questions form the core script your
					agent will follow in every conversation. Based on this script, I will now create a set of
					deterministic paths that guide the interaction from start to finish.
				</p>
				<p>
					Deterministic paths allow the conversation to branch logically depending on how a prospect answers,
					while still ensuring that the interaction moves toward a clear conclusion. I will build at least
					thirty structured paths using your questions. These paths help the agent handle common scenarios
					such as:
				</p>
				<ul className="list-disc pl-5 space-y-1">
					<li>A strong-fit lead who should move forward quickly</li>
					<li>A prospect who is uncertain about budget</li>
					<li>A prospect with unclear needs or use case</li>
					<li>A poor-fit lead who requires a polite and consistent disqualification</li>
				</ul>
				<p>
					Each path remains focused and ends within a reasonable number of steps. Regardless of the branch,
					the agent will always conclude with:
				</p>
				<ul className="list-disc pl-5 space-y-1">
					<li>A qualification status such as Qualified, Nurture or Disqualified</li>
					<li>A prompt to offer your meeting link when appropriate</li>
					<li>A concise summary note reflecting key details from the conversation</li>
				</ul>
				<p>
					These paths ensure that your agent operates predictably, professionally and in alignment with the
					qualification framework we established.
				</p>
				<p>Please let me know when you are ready to proceed to the next step.</p>
			</div>
		</MessageShell>
	</div>
);

const DraftCard = ({ set }: { set: DraftSet }) => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="w-full space-y-3 text-sm text-gray-900">
				<p className="font-semibold text-gray-900">{set.title}</p>
				<p className="font-semibold text-gray-800">Primary questions:</p>
				{set.primary.map((q) => (
					<QuestionCard key={q} text={q} />
				))}
				<button className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit">Add question</button>
				<p className="font-semibold text-gray-800">Follow-up question:</p>
				<QuestionCard text={set.follow} />
				<button className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit">Add question</button>
				<div className="rounded-md bg-white/70 text-center text-xs text-gray-600 px-3 py-2">{set.progress}</div>
			</div>
		</MessageShell>
	</div>
);

const IntroCard = () => (
	<div className="rounded-[14px] border border-gray-200 bg-[#ebe9fb] p-4 shadow-sm space-y-3">
		<MessageShell>
			<div className="space-y-3 text-gray-900 text-sm leading-6">
				<p>
					Now that we have your ideal customer profile and eight qualification factors, I’ll generate the core
					qualification questions your agent will use in live conversations. This will form the standard flow
					your agent follows with new leads.
				</p>
				<p>
					You can edit, add, or remove any question. Once finalized, I’ll use this set to create branching
					paths that always end with
				</p>
				<ul className="list-disc pl-5 space-y-1 font-semibold">
					<li>a Qualification outcome</li>
					<li>a Meeting prompt</li>
					<li>and a Summary note.</li>
				</ul>
				<p>
					Below is your draft question bank, organized by qualification factor with primary and follow-up
					questions. All items are editable.
				</p>
				<p>1. Business Need and Fit</p>
				<p className="font-semibold text-gray-800">Primary questions:</p>
				<QuestionCard text="What specific challenge in your commercial real estate operations are you looking to improve right now?" />
				<QuestionCard text="How are you currently handling this issue across your team or portfolio?" />
				<button className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit">Add question</button>
				<p className="font-semibold text-gray-800">Follow-up question:</p>
				<QuestionCard text="What is the biggest friction point in your current process?" />
				<button className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit">Add question</button>
				<div className="rounded-md bg-white/70 text-center text-xs text-gray-600 px-3 py-2">
					Save and review next question (2/8)
				</div>
			</div>
		</MessageShell>
	</div>
);

export const DeterministicStep4: React.FC<OutputStepProps> = ({ open, onClose, onNext, onSaveForLater }) => {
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
					maxWidth: "1100px",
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
							<span className={`step-btn ${index === 3 ? "active" : ""}`}>
								{index < 3 && (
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
					<div className="space-y-5">
						<IntroCard />
						<UserInline text="Save and review next question" />
						{draftSets.slice(1, 7).map((set) => (
							<div key={set.title} className="space-y-3">
								<DraftCard set={set} />
								<UserInline text="Save and review next question" />
							</div>
						))}
						{draftSets.slice(7, 8).map((set) => (
							<div key={set.title} className="space-y-3">
								<DraftCard set={set} />
								<UserInline text="Save and review all questions" />
							</div>
						))}
						<ReviewList />
						<UserInline text="Save questions" />
						<FinalMessage />
						<UserInline text="I’m ready" />
					</div>

					<div className="text-center text-sm text-gray-800 mt-6">
						Your qualification questions are now finalized. Let’s move on to training your agent with
						supporting knowledge and defining fallback behavior for uncertain or incomplete answers.
					</div>
					<div className="mt-3 flex flex-col items-stretch gap-3">
						<button type="button" className="site-btn w-full" onClick={onNext}>
							Continue to Step 4: Knowledge and Fallback Behavior
						</button>
						<div className="flex flex-wrap justify-between gap-3">
							<button type="button" className="site-btn border-btn gray">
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
