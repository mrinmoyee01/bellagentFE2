import { Dialog, DialogTitle, DialogContent, Slider } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";

interface ModalResponse {
	threshold: string;
}

export type Threshold = "0.26" | "0.52" | "0.78";

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: ModalResponse, prompt: string) => void;
	initialData?: {
		threshold: Threshold;
		level1?: string;
		level2?: string;
		level3?: string;
	} | null;
	readOnly?: boolean;
}

const instructSchema = z.object({
	threshold: z.enum(["0.26", "0.52", "0.78"]),
	level1: z.string().optional(),
	level2: z.string().optional(),
	level3: z.string().optional(),
});
type FormValues = z.infer<typeof instructSchema>;

// const promptPart1 = `Your agent is trained to answer customer questions using your knowledge base. It will give helpful, friendly replies that match the tone you want your customers to experience.

// How It Decides When to Answer
// When a customer asks a question, the agent searches your knowledge base.
// You choose how strict the match must be before it answers. This is controlled by a “confidence slider”:
// `;
// const promptPart2 = `
// Low : Agent will answer even if the match is loose (useful if your knowledge base is small).
// Medium : Agent will answer when it finds a reasonably close match.
// High : Agent will only answer when it finds a very strong match (safer if accuracy is critical).

// (Behind the scenes, this slider adjusts the confidence percentage used to determine when the AI responds.)
// What Customers See in a Reply
// A clear, friendly message based on the knowledge base.
// The top 3 most relevant answers from your knowledge base, so the customer has options.
// Example Response Format
// Hi,
// Thanks for reaching out! Here’s what I found that may help:

// 1. [Answer 1 from your knowledge base]
// 2. [Answer 2 from your knowledge base]
// 3. [Answer 3 from your knowledge base]`;

const promptPart1 = `<p>Your agent is trained to answer customer questions using your knowledge base. It will give helpful, friendly replies that match the tone you want your customers to experience.</p>
<h5>Decide when your agent should answer</h5>
<p>When a customer asks a question, the agent will search your knowledge base. 
Using the <span class="font-bold">Confidence Slider</span> below, please choose how strict the match must be before it answers.</p>`;
const promptPart2 = `
<div><span class="font-semibold text-[var(--success-500)]">Low</span> : Agent will answer even if the match is loose (useful if your knowledge base is small).</div>
<div><span class="font-semibold text-[var(--warning-400)]">Medium</span> : Agent will answer when it finds a reasonably close match.</div>
<div><span class="font-semibold text-[var(--error-500)]">High</span> : Agent will only answer when it finds a very strong match (safer if accuracy is critical).</div>`;

const promptPart3 = `
(Behind the scenes, this slider adjusts the confidence percentage used to determine when the AI responds.)
What Customers See in a Reply
A clear, friendly message based on the knowledge base.
The top 3 most relevant answers from your knowledge base, so the customer has options.
Example Response Format
Hi,  
Thanks for reaching out! Here’s what I found that may help:  
 
1. [Answer 1 from your knowledge base]  
2. [Answer 2 from your knowledge base]  
3. [Answer 3 from your knowledge base]`;

const marks = [
	{ value: 0.26, label: "Low" },
	{ value: 0.52, label: "Medium" },
	{ value: 0.78, label: "High" },
];

const pickThreshold = (t?: string): FormValues["threshold"] =>
	t === "0.26" || t === "0.52" || t === "0.78" ? t : "0.52";

export default function InstructAgentModal({ open, onClose, onSubmit, initialData, readOnly = false }: ModalProps) {
	const [submitting, setSubmitting] = useState(false);

	const {
		handleSubmit,
		reset,
		control,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(instructSchema),
		defaultValues: {
			threshold: "0.52",
			level1: "",
			level2: "",
			level3: "",
		},
	});

	// Reset form and show-checks on open or when initialData changes
	useEffect(() => {
		if (open) {
			reset({
				threshold: pickThreshold(initialData?.threshold), // ✅ always union-safe
				level1: initialData?.level1 ?? "",
				level2: initialData?.level2 ?? "",
				level3: initialData?.level3 ?? "",
			});
		}
	}, [open, initialData, reset]);

	const onFormSubmit = handleSubmit(async (data) => {
		try {
			setSubmitting(true);

			const payload: ModalResponse = { threshold: data.threshold };
			const prompt = `${promptPart1} ${data.threshold} ${promptPart2} ${promptPart3}`;

			// wait for parent onSubmit to finish (jodi async hoy)
			await onSubmit(payload, prompt);
		} finally {
			setSubmitting(false); // ekdom seshe off hobe
		}
	});

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2">
				Instruct your AI Agent
				{/* <span className="step-text">Steps 1/2</span> */}
			</DialogTitle>
			<DialogContent className="flex flex-col">
				<form
					onSubmit={onFormSubmit}
					noValidate
					className="space-y-6 flex flex-col flex-1 max-h-full overflow-hidden -mr-2"
				>
					<div className="flex flex-col flex-1 overflow-auto pr-2">
						{readOnly && (
							<div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/20 rounded-lg p-4 mb-6 flex items-start gap-3">
								<div className="flex flex-col gap-1">
									<h4 className="text-[14px] font-semibold text-yellow-800 dark:text-yellow-500 leading-[20px]">
										View Only Mode
									</h4>
									<p className="text-[14px] text-yellow-700 dark:text-yellow-600/80 leading-[20px]">
										This setting cannot be modified while editing an existing workflow.
									</p>
								</div>
							</div>
						)}

						{/* Threshold Block */}
						<div className="mb-4">
							{/* <div className="w-full px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"> */}
							<pre className="whitespace-pre-wrap break-words text-[16px] leading-[24px] text-gray-900 dark:text-gray-100 content-area-box pre-content">
								<div dangerouslySetInnerHTML={{ __html: promptPart1 }} />
								<div className="flex flex-col border border-gray-200 dark:border-gray-600 rounded-[10px] p-4 sm:p-6 md:p-8 lg:p-12 mt-4">
									<span className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[24px] md:leading-[26px] font-semibold mb-3">
										Confidence Slider
									</span>
									<Controller
										name="threshold"
										control={control}
										render={({ field }) => (
											<Slider
												min={0.26}
												max={0.78}
												step={null}
												disabled={readOnly}
												marks={marks}
												value={Number(field.value) || 0.52}
												onChange={(_, v) => field.onChange(String(v))} // ✅ cast to "0.26"|"0.52"|"0.78"
												valueLabelDisplay="auto"
												valueLabelFormat={(v) =>
													v === 0.26 ? "Low" : v === 0.52 ? "Medium" : v === 0.78 ? "High" : v
												}
											/>
										)}
									/>
								</div>
								<div dangerouslySetInnerHTML={{ __html: promptPart2 }} />
							</pre>
							{/* </div> */}
							{errors.threshold && (
								<p className="text-red-500 text-sm mt-1">{errors.threshold.message}</p>
							)}
						</div>

						{/* Level 1 */}
						{/* <div className="mb-4 flex flex-col">
							<FormControlLabel
								control={
									<Checkbox
										checked={showLevel1}
										onChange={(e) => setShowLevel1(e.target.checked)}
										className="dark:[&>svg]:!fill-gray-200 dark:[&.Mui-checked>svg]:!fill-[var(--brand-500)]"
									/>
								}
								label={
									<div className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium mb-1">
										<span>Level 1</span>
										<Tooltip title={toolTip}>
											<Info size={16} />
										</Tooltip>
									</div>
								}
							/>
							{showLevel1 && (
								<div>
									<input
										type="text"
										{...register("level1")}
										placeholder="Type Level 1..."
										className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							)}
						</div> */}

						{/* Level 2 */}
						{/* <div className="mb-4 flex flex-col">
							<FormControlLabel
								control={
									<Checkbox
										checked={showLevel2}
										onChange={(e) => setShowLevel2(e.target.checked)}
										className="dark:[&>svg]:!fill-gray-200 dark:[&.Mui-checked>svg]:!fill-[var(--brand-500)]"
									/>
								}
								label={
									<div className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium mb-1">
										<span>Level 2</span>
										<Tooltip title={toolTip}>
											<Info size={16} />
										</Tooltip>
									</div>
								}
							/>
							{showLevel2 && (
								<div>
									<input
										type="text"
										{...register("level2")}
										placeholder="Type Level 2..."
										className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							)}
						</div> */}

						{/* Level 3 */}
						{/* <div className="mb-4 flex flex-col">
							<FormControlLabel
								control={
									<Checkbox
										checked={showLevel3}
										onChange={(e) => setShowLevel3(e.target.checked)}
										className="dark:[&>svg]:!fill-gray-200 dark:[&.Mui-checked>svg]:!fill-[var(--brand-500)]"
									/>
								}
								label={
									<div className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium mb-1">
										<span>Level 3</span>
										<Tooltip title={toolTip}>
											<Info size={16} />
										</Tooltip>
									</div>
								}
							/>
							{showLevel3 && (
								<div>
									<input
										type="text"
										{...register("level3")}
										placeholder="Type Level 3..."
										className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</div>
							)}
						</div> */}
					</div>
					{/* <div className="flex justify-center">
                        <button
                            type="submit"
                            disabled={isSubmitting || submitting}
                            className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        >
                            {isSubmitting || submitting ? "Saving…" : "Save"}
                        </button>
                    </div> */}
					{/* Note Text */}
					<div className="text-sm bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200 px-4 py-3 rounded-md mt-2 mb-4">
						<strong className="font-semibold">Note:</strong> Any queries the AI cannot process will be
						automatically forwarded to your configured Slack channel. You can set this up in the
						Notifications tab.
					</div>

					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
						<button
							type="button"
							className="site-btn border-btn gray v2 md danger"
							onClick={onClose}
							disabled={isSubmitting || submitting}
						>
							{readOnly ? "Close" : "Cancel"}
						</button>
						{!readOnly && (
							<button
								type="submit"
								disabled={isSubmitting || submitting}
								// className={`w-full max-w-73 py-2 px-4 min-h-11 font-semibold rounded-[8px] font-medium transition outline-none
								// ${
								// 	isSubmitting || submitting
								// 		? "bg-gray-400 text-gray-200 cursor-not-allowed"
								// 		: "bg-brand-600 hover:bg-brand-400 text-white cursor-pointer"
								// }`}
								className="site-btn md"
							>
								{(isSubmitting || submitting) && <div className="btn-spin"></div>}
								{isSubmitting || submitting ? "Saving…" : "Next step"}
							</button>
						)}
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
