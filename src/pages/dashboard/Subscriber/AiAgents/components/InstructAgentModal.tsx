import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, useEffect } from "react";

interface ModalResponse {
    promptHtml: string;
    threshold: string;
    l1Checked: boolean;
    l2Checked: boolean;
    l3Checked: boolean;
    l1Value?: string;
    l2Value?: string;
    l3Value?: string;
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: ModalResponse) => void;
}

// 1) Schema includes `threshold` plus toggles & their values
const pasteSchema = z
    .object({
        threshold: z
            .string()
            .regex(/^\d*\.?\d+$/, "Must be a number")
            .refine((s) => {
                const n = parseFloat(s);
                return !isNaN(n) && n >= 0 && n <= 1;
            }, "Must be between 0 and 1"),
        l1Checked: z.boolean(),
        l2Checked: z.boolean(),
        l3Checked: z.boolean(),
        l1Value: z.string().optional(),
        l2Value: z.string().optional(),
        l3Value: z.string().optional(),
    })
    .refine((d) => !d.l1Checked || !!d.l1Value?.trim(), {
        path: ["l1Value"],
        message: "Level 1 text is required",
    })
    .refine((d) => !d.l2Checked || !!d.l2Value?.trim(), {
        path: ["l2Value"],
        message: "Level 2 text is required",
    })
    .refine((d) => !d.l3Checked || !!d.l3Value?.trim(), {
        path: ["l3Value"],
        message: "Level 3 text is required",
    });

type FormValues = z.infer<typeof pasteSchema>;

export const InstructAgentModal: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
    const [submitting, setSubmitting] = useState(false);
    const promptRef = useRef<HTMLDivElement>(null);

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(pasteSchema),
        defaultValues: {
            threshold: "0.7",
            l1Checked: false,
            l2Checked: false,
            l3Checked: false,
            l1Value: "",
            l2Value: "",
            l3Value: "",
        },
    });

    // Reset form when modal opens
    useEffect(() => {
        if (open) {
            reset({
                threshold: "0.7",
                l1Checked: false,
                l2Checked: false,
                l3Checked: false,
                l1Value: "",
                l2Value: "",
                l3Value: "",
            });
        }
    }, [open, reset]);

    const l1Checked = watch("l1Checked");
    const l2Checked = watch("l2Checked");
    const l3Checked = watch("l3Checked");

    const onFormSubmit = handleSubmit(async (data) => {
        setSubmitting(true);
        try {
            const response: ModalResponse = {
                promptHtml: promptRef.current?.innerHTML ?? "",
                ...data,
            };
            onSubmit(response);
        } finally {
            setSubmitting(false);
        }
    });

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Instruct your AI Agent</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate className="w-full">
                    {/* Instructions + editable threshold */}
                    <div className="mb-6">
                        <div ref={promptRef} className="w-full px-4 py-2 border rounded bg-white dark:bg-neutral-700 text-sm leading-relaxed">
                            <div>You are an AI customer support assistant.</div>
                            <div>Given the user's message and the knowledge base, write a clear and friendly response that:</div>
                            <div>1. Addresses the question directly using knowledgebase info.</div>
                            <div>2. Avoids hallucinations or assumptions.</div>
                            <div>
                                If top Pinecone match has a confidence score above{" "}
                                <input type="text" {...register("threshold")} className="inline w-12 px-1 mx-1 border rounded text-sm" /> reply to the
                                user.
                            </div>
                            <div>Give Top 3 match results to the query from the Knowledge base</div>
                            <div>---</div>
                            <div>--- Response Format ---</div>
                            <div>Hi,</div>
                            <div>Thanks for reaching out! [Contextual answer here. (AI generated)]</div>
                            <div>Let me know if you have any more questions!</div>
                        </div>
                        {errors.threshold && <p className="text-red-500 text-sm mt-1">{errors.threshold.message}</p>}
                    </div>

                    {/* Level 1 Toggle */}
                    <div className="mb-6">
                        <label className="inline-flex items-center gap-x-3 mb-2 cursor-pointer">
                            <span className="text-sm font-medium">Level 1</span>
                            <input type="checkbox" {...register("l1Checked")} className="sr-only peer" />
                            <div
                                className="relative w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-600
                              peer-focus:ring-4 peer-focus:ring-blue-300 dark:bg-gray-700 dark:peer-focus:ring-blue-800
                              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                              after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                              peer-checked:after:translate-x-full peer-checked:after:border-white"
                            />
                        </label>
                        {l1Checked && (
                            <>
                                <input
                                    type="text"
                                    {...register("l1Value")}
                                    placeholder="Type Level 1..."
                                    className="w-full px-3 py-2 border rounded"
                                />
                                {errors.l1Value && <p className="text-red-500 text-sm mt-1">{errors.l1Value.message}</p>}
                            </>
                        )}
                    </div>

                    {/* Level 2 Toggle */}
                    <div className="mb-6">
                        <label className="inline-flex items-center gap-x-3 mb-2 cursor-pointer">
                            <span className="text-sm font-medium">Level 2</span>
                            <input type="checkbox" {...register("l2Checked")} className="sr-only peer" />
                            <div
                                className="relative w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-600
                              peer-focus:ring-4 peer-focus:ring-blue-300 dark:bg-gray-700 dark:peer-focus:ring-blue-800
                              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                              after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                              peer-checked:after:translate-x-full peer-checked:after:border-white"
                            />
                        </label>
                        {l2Checked && (
                            <>
                                <input
                                    type="text"
                                    {...register("l2Value")}
                                    placeholder="Type Level 2..."
                                    className="w-full px-3 py-2 border rounded"
                                />
                                {errors.l2Value && <p className="text-red-500 text-sm mt-1">{errors.l2Value.message}</p>}
                            </>
                        )}
                    </div>

                    {/* Level 3 Toggle */}
                    <div className="mb-6">
                        <label className="inline-flex items-center gap-x-3 mb-2 cursor-pointer">
                            <span className="text-sm font-medium">Level 3</span>
                            <input type="checkbox" {...register("l3Checked")} className="sr-only peer" />
                            <div
                                className="relative w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-600
                              peer-focus:ring-4 peer-focus:ring-blue-300 dark:bg-gray-700 dark:peer-focus:ring-blue-800
                              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                              after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                              peer-checked:after:translate-x-full peer-checked:after:border-white"
                            />
                        </label>
                        {l3Checked && (
                            <>
                                <input
                                    type="text"
                                    {...register("l3Value")}
                                    placeholder="Type Level 3..."
                                    className="w-full px-3 py-2 border rounded"
                                />
                                {errors.l3Value && <p className="text-red-500 text-sm mt-1">{errors.l3Value.message}</p>}
                            </>
                        )}
                    </div>

                    <div className="flex justify-center pb-6">
                        <button type="submit" disabled={submitting} className="w-full py-2 bg-brand-600 text-white rounded">
                            {submitting ? "Saving…" : "Save"}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default InstructAgentModal;
