import CloseIcon from "@mui/icons-material/Close";
import {
	Avatar,
	Dialog,
	DialogContent,
	DialogTitle,
	FormControl,
	FormControlLabel,
	IconButton,
	Radio,
	RadioGroup,
	TextField,
} from "@mui/material";
import { type FormEvent, Fragment, useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useParams } from "react-router-dom";

import { useIndustryPilotFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

const STEP_LABELS = ["1. Industry", "2. Customer", "3. Scoring"];
const INITIAL_CONVERSATION: ConversationFlowTurn[] = [{ system_msg: "Start the setup flow", user_msg: "" }];

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";

const hasChatCompleted = (res: any) =>
	res?.data?.chat_end === 1 || res?.data?.continue_chat === 1 || res?.chat_end === 1;

// const buildSubIndustryMessage = (msg: string, subIndustries: string[]) => {
// 	const list = subIndustries.map((opt) => `- ${opt}`).join("\n");
// 	return [msg, list].filter(Boolean).join("\n\n");
// };

const mergeUserResponse = (history: ConversationFlowTurn[], response: string) => {
	const updated = history.map((turn) => ({ ...turn }));

	for (let i = updated.length - 1; i >= 0; i -= 1) {
		const turn = updated[i];
		if (turn.system_msg && (!turn.user_msg || turn.user_msg.trim() === "")) {
			updated[i] = { ...turn, user_msg: response };
			return updated;
		}
	}

	updated.push({ user_msg: response });
	return updated;
};

export default function ProfilepilotStep1({
	open,
	onClose,
	onNext,
	onIndustryResolved,
	flowRunId,
}: {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onIndustryResolved?: (industry: string, subIndustry: string) => void;
	flowRunId: string;
}) {
	const { id } = useParams<{ id: string }>();
	const agentId = id || "";
	const [conversation, setConversation] = useState<ConversationFlowTurn[]>([...INITIAL_CONVERSATION]);
	const [userInput, setUserInput] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [chatComplete, setChatComplete] = useState(false);
	const [errorText, setErrorText] = useState("");
	const [subIndustryMeta, setSubIndustryMeta] = useState<{
		options: string[];
		turnIndex: number;
		msg2?: string;
	} | null>(null);
	const [selectedSubIndustry, setSelectedSubIndustry] = useState("");

	const [industryFlow] = useIndustryPilotFlowMutation();

	const hasPendingPrompt = useMemo(
		() =>
			conversation.some(
				(turn, index) =>
					!!turn.system_msg &&
					(!turn.user_msg || turn.user_msg.trim() === "") &&
					!(index === 0 && turn.system_msg === INITIAL_CONVERSATION[0].system_msg)
			),
		[conversation]
	);

	useEffect(() => {
		if (open) {
			setConversation([...INITIAL_CONVERSATION]);
			setUserInput("");
			setErrorText("");
			setChatComplete(false);
			setSubIndustryMeta(null);
			setSelectedSubIndustry("");
			void fetchInitialMessage();
		}
	}, [open]);

	const fetchInitialMessage = async () => {
		setIsSubmitting(true);
		setErrorText("");
		try {
			const payload = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId,
					messages: INITIAL_CONVERSATION,
				},
			};
			const res = await industryFlow(payload).unwrap();
			applyResponse(res, [...INITIAL_CONVERSATION]);
		} catch (err) {
			setErrorText(getErrorMessage(err));
		} finally {
			setIsSubmitting(false);
		}
	};

	// const applyResponse = (res: any, fallbackConversation: ConversationFlowTurn[]) => {

	//     console.log(res.data.aiResponse)
	// 	const data = res?.data?.aiResponse ?? {};
	// 	const {
	// 		msg,
	// 		msg_2: msg2,
	// 		sub_industries: subIndustries,
	// 		continue_chat: continueChat,
	// 		chat_end: chatEnd,
	// 		final_result: finalResult,
	// 		updated_converstation: updatedConversation,
	// 	} = data;

	// 	const nextConversation = (updatedConversation as ConversationFlowTurn[] | undefined)?.length
	// 		? updatedConversation.map((turn: ConversationFlowTurn) => ({ ...turn }))
	// 		: [...fallbackConversation];

	// 	if (Array.isArray(subIndustries) && subIndustries.length > 0 && msg) {
	// 		setSelectedSubIndustry("");
	// 		const combinedMsg = buildSubIndustryMessage(msg, subIndustries);
	// 		if (nextConversation.length) {
	// 			const lastIdx = nextConversation.length - 1;
	// 			const lastTurn = nextConversation[lastIdx];
	// 			nextConversation[lastIdx] = { ...lastTurn, system_msg: combinedMsg };
	// 		} else {
	// 			nextConversation.push({ system_msg: combinedMsg });
	// 		}
	// 		setSubIndustryMeta({
	// 			options: subIndustries,
	// 			turnIndex: nextConversation.length - 1,
	// 			msg2: msg2 || "",
	// 		});
	// 	} else if (msg) {
	// 		setSelectedSubIndustry("");
	// 		setSubIndustryMeta(null);
	// 		if (!nextConversation.length || nextConversation[nextConversation.length - 1]?.system_msg !== msg) {
	// 			nextConversation.push({ system_msg: msg });
	// 		}
	// 	} else {
	// 		setSubIndustryMeta(null);
	// 		setSelectedSubIndustry("");
	// 	}

	// 	if (!msg && !(Array.isArray(subIndustries) && subIndustries.length) && !updatedConversation) {
	// 		setErrorText("Something went wrong. Please try again.");
	// 	}

	// 	setConversation(nextConversation);
	// 	setChatComplete(hasChatCompleted({ data: { continue_chat: continueChat, chat_end: chatEnd } }));

	// 	if (continueChat === 1 && finalResult?.industry && finalResult?.sub_industry) {
	// 		onIndustryResolved?.(finalResult.industry, finalResult.sub_industry);
	// 	}
	// };

	const applyResponse = (res: any, fallbackConversation: ConversationFlowTurn[]) => {
		const data = res?.data ?? {};
		const {
			msg,
			msg_2: msg2,
			sub_industries: subIndustries,
			continue_chat: continueChat,
			chat_end: chatEnd,
			final_result: finalResult,
			updated_converstation: updatedConversation,
		} = data;

		let nextConversation: ConversationFlowTurn[];

		if (updatedConversation?.length) {
			// Backend gave us full conversation
			nextConversation = updatedConversation.map((t: ConversationFlowTurn) => ({ ...t }));
		} else {
			// Backend NOT sending updated_conversation → WE append manually
			nextConversation = [...fallbackConversation];

			if (msg) {
				nextConversation.push({
					system_msg: msg,
					user_msg: "",
				});
			}
		}

		// Only UI metadata
		if (Array.isArray(subIndustries) && subIndustries.length > 0) {
			setSubIndustryMeta({
				options: subIndustries,
				turnIndex: nextConversation.length - 1,
				msg2,
			});
		} else {
			setSubIndustryMeta(null);
		}

		setConversation(nextConversation);

		setChatComplete(
			hasChatCompleted({
				data: { continue_chat: continueChat, chat_end: chatEnd },
			})
		);

		if (continueChat === 1 && finalResult?.industry && finalResult?.sub_industry) {
			onIndustryResolved?.(finalResult.industry, finalResult.sub_industry);
		}
	};

	const submitConversation = async () => {
		const trimmed = userInput.trim();
		if (!trimmed || isSubmitting) return;
		if (!hasPendingPrompt) {
			setErrorText("Waiting for the next prompt. Please try again shortly.");
			return;
		}

		const previousConversation = conversation.map((turn) => ({ ...turn }));
		setIsSubmitting(true);
		setErrorText("");

		const updatedConversation = mergeUserResponse(conversation, trimmed);
		setConversation(updatedConversation);
		setUserInput("");
		setSelectedSubIndustry("");
		setSubIndustryMeta(null);

		try {
			const payload = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId,
					messages: updatedConversation,
				},
			};

			const res = await industryFlow(payload).unwrap();
			applyResponse(res, updatedConversation);
		} catch (err) {
			setErrorText(getErrorMessage(err));
			setConversation(previousConversation);
			setUserInput(trimmed);
			setSelectedSubIndustry(trimmed);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		void submitConversation();
	};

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
					maxWidth: "1040px",
					borderRadius: "12px",
				},
			}}
		>
			<DialogTitle className="!text-left flex items-start justify-between gap-4 !pb-2">
				<div className="flex flex-col gap-1">
					<span className="text-xl font-semibold text-[#1f2937]">Instruct Agent</span>
					<span className="text-sm text-gray-600">Follow the steps below to configure your agent</span>
				</div>
				<IconButton aria-label="Close" onClick={onClose} size="small">
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent className="!pt-2">
				<div className="agentCreate-steps mt-2 !mb-0">
					{STEP_LABELS.map((step, index) => (
						<div key={step} className="step-btnset">
							<span className={`step-btn ${index === 0 ? "active" : ""}`}>
								{step}
								{index === 0 && <span className="sr-only">Current step</span>}
							</span>
							{index < STEP_LABELS.length - 1 && (
								<img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />
							)}
						</div>
					))}
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container space-y-4">
						{conversation.map((turn, index) => {
							const isInitial =
								index === 0 && turn.system_msg === INITIAL_CONVERSATION[0].system_msg && !turn.user_msg;
							if (isInitial) return null;

							return (
								<Fragment key={index}>
									{turn.system_msg && (
										<div
											key={`system-${index}`}
											className="chat-list justify-start pl-14"
											aria-label="Assistant message"
										>
											<Avatar
												src="/images/bellagent-logo-icon2.svg"
												sx={{ width: 40, height: 40 }}
												className="chat-avatar left-0"
											/>
											<div className="message-area max-w-[760px] w-full">
												<div className="message-top">
													<span className="nm">Bellagent</span>
												</div>
												<div className="message-box ai">
													<ReactMarkdown remarkPlugins={[remarkGfm]}>
														{turn.system_msg}
													</ReactMarkdown>
													{subIndustryMeta && subIndustryMeta.turnIndex === index && (
														<div className="mt-4 flex flex-col gap-3">
															<FormControl component="fieldset">
																<RadioGroup
																	value={selectedSubIndustry}
																	onChange={(e) => {
																		setSelectedSubIndustry(e.target.value);
																		setUserInput(e.target.value);
																		setErrorText("");
																	}}
																>
																	{subIndustryMeta.options.map((option) => (
																		<FormControlLabel
																			key={option}
																			value={option}
																			control={<Radio color="primary" />}
																			label={option}
																			className="!items-start"
																		/>
																	))}
																</RadioGroup>
															</FormControl>
															{subIndustryMeta.msg2 && (
																<p className="text-sm text-gray-700">
																	{subIndustryMeta.msg2}
																</p>
															)}
														</div>
													)}
												</div>
											</div>
										</div>
									)}

									{turn.user_msg && (
										<div
											key={`user-${index}`}
											className="chat-list justify-end mt-4"
											aria-label="User message"
										>
											<div className="message-area max-w-[620px] w-full ml-auto">
												<div className="message-top">
													<span className="nm">You</span>
												</div>
												<div className="message-box">
													<ReactMarkdown remarkPlugins={[remarkGfm]}>
														{turn.user_msg}
													</ReactMarkdown>
												</div>
											</div>
										</div>
									)}
								</Fragment>
							);
						})}
					</div>

					{isSubmitting && (
						<div className="flex justify-center py-3">
							<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin" />
						</div>
					)}

					{chatComplete ? (
						<div className="flex flex-col gap-4 w-full mt-6">
							<span className="step-success">
								Your industry and audience are now set. Let’s move on to defining your Ideal Customer
								Profile.
							</span>
							<button type="button" className="site-btn border-btn gray v2" onClick={onNext}>
								Continue to Step 2
							</button>
						</div>
					) : (
						<form className="w-full relative mt-6" onSubmit={handleSubmit}>
							<TextField
								placeholder="Type your answer..."
								value={userInput}
								onChange={(e) => setUserInput(e.target.value.replace(/^\s+/, ""))}
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										void submitConversation();
									}
								}}
								disabled={isSubmitting || !hasPendingPrompt}
								fullWidth
								multiline
								minRows={3}
								size="small"
								className="[&>.MuiInputBase-root]:!pb-13.5"
							/>
							{errorText && (
								<p className="text-red-600 text-sm mt-2" role="alert">
									{errorText}
								</p>
							)}
							<button
								type="submit"
								disabled={isSubmitting || !userInput.trim() || !hasPendingPrompt}
								className={`site-btn absolute bottom-2 right-2 flex items-center gap-2 ${
									isSubmitting || !userInput.trim() || !hasPendingPrompt
										? "opacity-60 cursor-not-allowed"
										: ""
								}`}
							>
								{isSubmitting && (
									<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
								)}
								<span>{isSubmitting ? "Loading..." : "Continue"}</span>
							</button>
						</form>
					)}
				</div>

				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2" onClick={onClose}>
						Save for later
					</button>
					<button type="button" className="site-btn" onClick={onNext} disabled={!chatComplete}>
						Save and continue
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
