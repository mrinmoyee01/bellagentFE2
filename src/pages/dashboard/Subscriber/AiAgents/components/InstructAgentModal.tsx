import { Dialog, DialogTitle, DialogContent, Tooltip, Checkbox, FormControlLabel } from "@mui/material";
import { Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";

interface ModalResponse {
    threshold: string;
    level1?: string;
    level2?: string;
    level3?: string;
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: ModalResponse, prompt: string) => void;
    initialData?: {
        threshold: string;
        level1?: string;
        level2?: string;
        level3?: string;
    } | null;
}

const instructSchema = z.object({
    threshold: z
        .string()
        .regex(/^\d*\.?\d+$/, "Must be a number")
        .refine((s) => {
            const n = parseFloat(s);
            return !isNaN(n) && n >= 0 && n <= 1;
        }, "Must be between 0 and 1"),
    level1: z.string().optional(),
    level2: z.string().optional(),
    level3: z.string().optional(),
});
type FormValues = z.infer<typeof instructSchema>;

export default function InstructAgentModal({ open, onClose, onSubmit, initialData }: ModalProps) {
    const [submitting, setSubmitting] = useState(false);
    const [showLevel1, setShowLevel1] = useState(false);
    const [showLevel2, setShowLevel2] = useState(false);
    const [showLevel3, setShowLevel3] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(instructSchema),
        defaultValues: {
            threshold: "0.7",
            level1: "",
            level2: "",
            level3: "",
        },
    });

    // Reset form and show-checks on open or when initialData changes
    useEffect(() => {
        if (open) {
            reset({
                threshold: initialData?.threshold ?? "0.7",
                level1: initialData?.level1 ?? "",
                level2: initialData?.level2 ?? "",
                level3: initialData?.level3 ?? "",
            });
            setShowLevel1(Boolean(initialData?.level1));
            setShowLevel2(Boolean(initialData?.level2));
            setShowLevel3(Boolean(initialData?.level3));
        }
    }, [open, initialData, reset]);

    const onFormSubmit = handleSubmit((data) => {
        setSubmitting(true);

        const prompt = `
You are an AI customer support assistant.
Given the user's message and the knowledge base, write a clear and friendly response that:
1. Addresses the question directly using knowledgebase info.
2. Avoids hallucinations or assumptions.
3. If top Pinecone match has a confidence score above ${data.threshold} reply to the user.
4. Give Top 3 match results to the query from the Knowledge base.

--- Response Format ---
Hi,
Thanks for reaching out! [Contextual answer here. (AI generated)]
Let me know if you have any more questions!
`.trim();

        const payload: ModalResponse = { threshold: data.threshold };
        if (showLevel1 && data.level1?.trim()) payload.level1 = data.level1.trim();
        if (showLevel2 && data.level2?.trim()) payload.level2 = data.level2.trim();
        if (showLevel3 && data.level3?.trim()) payload.level3 = data.level3.trim();
        onSubmit(payload, prompt);
        setSubmitting(false);
    });

    const randomTooltip = (level: number) => `This is some random tip for Level ${level}.`;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Instruct your AI Agent</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate className="space-y-6 pt-2">
                    {/* Threshold Block */}
                    <div>
                        <div className="w-full px-4 py-2 border rounded bg-white dark:bg-neutral-700 text-sm leading-relaxed">
                            <div>You are an AI customer support assistant.</div>
                            <div>Given the user's message and the knowledge base, write a clear and friendly response that:</div>
                            <div>1. Addresses the question directly using knowledgebase info.</div>
                            <div>2. Avoids hallucinations or assumptions.</div>
                            <div>
                                3. If top Pinecone match has a confidence score above{" "}
                                <input type="text" {...register("threshold")} className="inline w-12 px-1 mx-1 border rounded text-sm" />
                                reply to the user.
                            </div>
                            <div>4. Give Top 3 match results to the query from the Knowledge base</div>
                            <div>---</div>
                            <div>--- Response Format ---</div>
                            <div>Hi,</div>
                            <div>Thanks for reaching out! [Contextual answer here. (AI generated)]</div>
                            <div>Let me know if you have any more questions!</div>
                        </div>
                        {errors.threshold && <p className="text-red-500 text-sm mt-1">{errors.threshold.message}</p>}
                    </div>

                    {/* Level 1 */}
                    <div className="flex items-center space-x-2">
                        <FormControlLabel
                            control={<Checkbox checked={showLevel1} onChange={(e) => setShowLevel1(e.target.checked)} />}
                            label={
                                <div className="flex items-center space-x-1">
                                    <span>Level 1</span>
                                    <Tooltip title={randomTooltip(1)}>
                                        <Info size={16} />
                                    </Tooltip>
                                </div>
                            }
                        />
                    </div>
                    {showLevel1 && (
                        <div>
                            <input type="text" {...register("level1")} placeholder="Type Level 1..." className="w-full px-3 py-2 border rounded" />
                        </div>
                    )}

                    {/* Level 2 */}
                    <div className="flex items-center space-x-2">
                        <FormControlLabel
                            control={<Checkbox checked={showLevel2} onChange={(e) => setShowLevel2(e.target.checked)} />}
                            label={
                                <div className="flex items-center space-x-1">
                                    <span>Level 2</span>
                                    <Tooltip title={randomTooltip(2)}>
                                        <Info size={16} />
                                    </Tooltip>
                                </div>
                            }
                        />
                    </div>
                    {showLevel2 && (
                        <div>
                            <input type="text" {...register("level2")} placeholder="Type Level 2..." className="w-full px-3 py-2 border rounded" />
                        </div>
                    )}

                    {/* Level 3 */}
                    <div className="flex items-center space-x-2">
                        <FormControlLabel
                            control={<Checkbox checked={showLevel3} onChange={(e) => setShowLevel3(e.target.checked)} />}
                            label={
                                <div className="flex items-center space-x-1">
                                    <span>Level 3</span>
                                    <Tooltip title={randomTooltip(3)}>
                                        <Info size={16} />
                                    </Tooltip>
                                </div>
                            }
                        />
                    </div>
                    {showLevel3 && (
                        <div>
                            <input type="text" {...register("level3")} placeholder="Type Level 3..." className="w-full px-3 py-2 border rounded" />
                        </div>
                    )}

                    <button type="submit" disabled={isSubmitting || submitting} className="w-full py-2 bg-brand-600 text-white rounded">
                        {isSubmitting || submitting ? "Saving…" : "Save"}
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
