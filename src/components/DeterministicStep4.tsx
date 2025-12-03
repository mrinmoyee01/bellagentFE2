import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

type OutputStepProps = {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onSaveForLater?: () => void;
};

const steps = ["1. Instruct", "2. Qualifiers", "3. Identity", "4. Output", "5. Finalize"];

const blueprintBlocks = [
	{
		title: "Output blueprint",
		description:
			"Your agent will capture a clean summary of every lead, propose the next best action, and log it everywhere you need. You can fine tune the structure, tone, and where it gets delivered.",
	},
	{
		title: "Delivery & handoff",
		description:
			"Decide whether the agent shares links, files, or next steps automatically, and which teams get notified.",
	},
	{
		title: "Data compliance",
		description: "Confirm what’s stored, what’s anonymized, and where PII is masked before syncing anywhere.",
	},
];

const previewRows = [
	{
		label: "Lead summary",
		value: "Sarah Chen, Head of Growth at NovaMart (Marketplace). Looking for an onboarding workflow that boosts seller activation. Budget aligned to mid-tier plan.",
	},
	{
		label: "Qualification signal",
		value: "High intent — matched 7/8 qualification factors. Key drivers: business fit, timing, budget readiness.",
	},
	{
		label: "Risks & blockers",
		value: "Needs security review and data residency confirmation for EU sellers.",
	},
	{
		label: "Recommended next step",
		value: "Offer a 20-minute onboarding audit and send a Calendly link with 3 time slots this week.",
	},
];

const distributionOptions = [
	{ title: "Send recap to lead", hint: "Includes action items and scheduling link." },
	{ title: "Notify sales channel", hint: "Post to Slack and CRM timeline." },
	{ title: "Create CRM note", hint: "Attach structured summary with scores." },
	{ title: "Escalate to manager", hint: "If risk is high or deal is enterprise." },
];

const rules = [
	"Keep tone concise, confident, and human.",
	"Never expose internal notes in the lead-facing recap.",
	"Flag compliance risks before scheduling.",
	"Respect do-not-contact rules automatically.",
];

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
					maxWidth: "1080px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex items-center justify-between">
				<div>
					<p className="text-lg font-semibold text-gray-900">Configure Output Experience</p>
					<p className="text-sm text-gray-600">
						Shape how every qualified conversation is summarized and shared.
					</p>
				</div>
				<IconButton onClick={onClose} size="small" aria-label="Close">
					<CloseIcon fontSize="small" />
				</IconButton>
			</DialogTitle>

			<DialogContent className="space-y-6">
				<div className="agentCreate-steps mt-2 !mb-0">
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
					<div className="grid gap-6">
						<section className="rounded-2xl border border-gray-200 bg-gradient-to-r from-indigo-50 via-white to-slate-50 p-5 shadow-sm">
							<p className="text-sm font-medium text-indigo-800 uppercase tracking-[0.08em]">
								Assistant Brief
							</p>
							<h3 className="mt-2 text-xl font-semibold text-gray-900">
								“Send a crisp summary, suggest the next best step, and push it to the right channels.”
							</h3>
							<p className="mt-3 text-sm text-gray-700 max-w-4xl">
								Your agent will generate a structured recap after every interaction. Review the
								blueprint below to ensure the content, tone, and distribution matches what you see in
								the Figma frames.
							</p>
						</section>

						<section className="grid gap-4 md:grid-cols-3">
							{blueprintBlocks.map((block) => (
								<div
									key={block.title}
									className="rounded-xl border border-gray-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
								>
									<p className="text-sm font-semibold text-gray-900">{block.title}</p>
									<p className="mt-2 text-sm text-gray-600 leading-relaxed">{block.description}</p>
								</div>
							))}
						</section>

						<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
							<div className="flex items-center justify-between gap-4">
								<div>
									<p className="text-base font-semibold text-gray-900">
										Preview: What the agent will share
									</p>
									<p className="text-sm text-gray-600">
										This mirrors the long-form modal preview from the Figma screenshots.
									</p>
								</div>
								<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
									Auto-generated
								</span>
							</div>
							<div className="mt-4 grid gap-4 md:grid-cols-2">
								{previewRows.map((row) => (
									<div key={row.label} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
										<p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
											{row.label}
										</p>
										<p className="mt-2 text-sm leading-relaxed text-gray-800">{row.value}</p>
									</div>
								))}
							</div>
						</section>

						<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
							<div className="flex items-center justify-between gap-4">
								<div>
									<p className="text-base font-semibold text-gray-900">Where it gets delivered</p>
									<p className="text-sm text-gray-600">
										Choose distribution points that mirror the Figma layout.
									</p>
								</div>
								<span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
									Routing
								</span>
							</div>
							<div className="mt-4 grid gap-3 sm:grid-cols-2">
								{distributionOptions.map((option) => (
									<div
										key={option.title}
										className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3"
									>
										<div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600" />
										<div>
											<p className="text-sm font-semibold text-gray-900">{option.title}</p>
											<p className="text-sm text-gray-600">{option.hint}</p>
										</div>
									</div>
								))}
							</div>
						</section>

						<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-base font-semibold text-gray-900">Rules & exceptions</p>
									<p className="text-sm text-gray-600">
										Keep the assistant aligned with policy before sending anything out.
									</p>
								</div>
								<div className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
									Guardrails
								</div>
							</div>
							<ul className="mt-3 space-y-2 text-sm text-gray-800">
								{rules.map((rule) => (
									<li key={rule} className="flex items-start gap-2">
										<span className="mt-1 h-1.5 w-1.5 rounded-full bg-gray-700" />
										<span>{rule}</span>
									</li>
								))}
							</ul>
						</section>

						<section className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 p-5 text-indigo-900 shadow-inner">
							<p className="text-sm font-semibold uppercase tracking-[0.08em]">Final polish</p>
							<p className="mt-2 text-base font-semibold">
								Add the finishing touches you saw in the Figma screens: CTA buttons, spacing, and
								stacked sections.
							</p>
							<p className="mt-2 text-sm leading-relaxed">
								This modal intentionally mirrors a long, scrollable layout: hero brief, preview cards,
								delivery settings, and guardrails. Wire up your data later — the scaffolding is ready.
							</p>
						</section>
					</div>
				</div>

				<div className="flex flex-wrap justify-end gap-3">
					<button type="button" className="site-btn border-btn gray v2" onClick={onSaveForLater}>
						Save for later
					</button>
					<button type="button" className="site-btn border-btn gray" onClick={onClose}>
						Back
					</button>
					<button type="button" className="site-btn" onClick={onNext}>
						Continue to Finalize
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
