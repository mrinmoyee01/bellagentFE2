import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: () => void;
	onSaveForLater?: () => void;
};

const steps = ["1. Instruct", "2. Qualifiers", "3. Identity", "4. Output", "5. Finalize"];

const recapItems = [
	{ label: "Industry & audience", value: "Marketplace, Growth teams, Mid-market" },
	{ label: "Qualification model", value: "8 weighted factors with risk flags" },
	{ label: "Output delivery", value: "Slack + CRM note + customer email recap" },
	{ label: "Routing rules", value: "Escalate if budget > $50k or security flagged" },
];

const handoffSteps = [
	"Confirm meeting link or handoff instructions are present.",
	"Keep internal notes separate from lead-facing copy.",
	"Apply PII masking before pushing to shared channels.",
	"Mark conversation as complete and sync to CRM.",
];

const checklist = [
	"All steps reviewed in the long Figma modal.",
	"Tone and formatting match the earlier preview.",
	"Data destinations and guardrails double-checked.",
	"Ready to ship to production.",
];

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
					maxWidth: "960px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex items-center justify-between">
				<div>
					<p className="text-lg font-semibold text-gray-900">Finalize & Launch</p>
					<p className="text-sm text-gray-600">
						Last checkpoint before you publish the deterministic workflow.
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
					<div className="space-y-6">
						<section className="rounded-2xl border border-gray-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 p-5 shadow-sm">
							<p className="text-sm font-semibold text-indigo-800 uppercase tracking-[0.08em]">
								Launch checklist
							</p>
							<h3 className="mt-2 text-xl font-semibold text-gray-900">
								Everything looks aligned with the Figma mock.
							</h3>
							<p className="mt-2 text-sm text-gray-700">
								This modal is intentionally long-form to mirror the stacked sections in the provided
								screenshots. Review and confirm when ready.
							</p>
						</section>

						<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
							<p className="text-base font-semibold text-gray-900">Configuration recap</p>
							<div className="mt-3 grid gap-3 sm:grid-cols-2">
								{recapItems.map((item) => (
									<div
										key={item.label}
										className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 shadow-[0_10px_30px_rgba(15,23,42,0.04)]"
									>
										<p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
											{item.label}
										</p>
										<p className="mt-1 text-sm text-gray-800">{item.value}</p>
									</div>
								))}
							</div>
						</section>

						<section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-base font-semibold text-gray-900">Handoff rules</p>
									<p className="text-sm text-gray-600">
										Align on the exact exit criteria before marking a conversation done.
									</p>
								</div>
								<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
									Required
								</span>
							</div>
							<ul className="mt-3 space-y-2 text-sm text-gray-800">
								{handoffSteps.map((step) => (
									<li key={step} className="flex items-start gap-2">
										<span className="mt-1 h-1.5 w-1.5 rounded-full bg-gray-700" />
										<span>{step}</span>
									</li>
								))}
							</ul>
						</section>

						<section className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50 p-5 text-indigo-900 shadow-inner">
							<p className="text-sm font-semibold uppercase tracking-[0.08em]">Ready to publish</p>
							<div className="mt-3 grid gap-3 sm:grid-cols-2">
								{checklist.map((item) => (
									<div key={item} className="flex items-start gap-3 rounded-xl bg-white/60 px-4 py-3">
										<div className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-600" />
										<p className="text-sm text-indigo-900">{item}</p>
									</div>
								))}
							</div>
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
					<button type="button" className="site-btn" onClick={onNextStep}>
						Publish workflow
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
