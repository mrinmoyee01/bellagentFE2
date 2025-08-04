import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, useEffect } from "react";

interface ModalResponse {
    promptHtml: string;
    threshold: string;
    level1?: string;
    level2?: string;
    level3?: string;
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: ModalResponse) => void;
}

// Schema now only has threshold + level1/2/3, all required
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

const InstructAgentModal: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
    const [submitting, setSubmitting] = useState(false);
    const promptRef = useRef<HTMLDivElement>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(instructSchema),
        defaultValues: {
            threshold: "0.7",
            level1: "",
            level2: "",
            level3: "",
        },
    });

    // Reset on open
    useEffect(() => {
        if (open) {
            reset({ threshold: "0.7", level1: "", level2: "", level3: "" });
        }
    }, [open, reset]);

    const onFormSubmit = handleSubmit(async (data) => {
        setSubmitting(true);
        try {
            const payload: ModalResponse = {
                promptHtml: promptRef.current?.innerHTML ?? "",
                threshold: data.threshold,
            };
            if (data.level1?.trim()) payload.level1 = data.level1.trim();
            if (data.level2?.trim()) payload.level2 = data.level2.trim();
            if (data.level3?.trim()) payload.level3 = data.level3.trim();

            onSubmit(payload);
        } finally {
            setSubmitting(false);
        }
    });

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Instruct your AI Agent</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate className="w-full">
                    {/* Prompt block with editable threshold */}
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

                    {/* Level 1 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 1</label>
                        <input type="text" {...register("level1")} placeholder="Type Level 1..." className="w-full px-3 py-2 border rounded" />
                        {errors.level1 && <p className="text-red-500 text-sm mt-1">{errors.level1.message}</p>}
                    </div>

                    {/* Level 2 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 2</label>
                        <input type="text" {...register("level2")} placeholder="Type Level 2..." className="w-full px-3 py-2 border rounded" />
                        {errors.level2 && <p className="text-red-500 text-sm mt-1">{errors.level2.message}</p>}
                    </div>

                    {/* Level 3 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 3</label>
                        <input type="text" {...register("level3")} placeholder="Type Level 3..." className="w-full px-3 py-2 border rounded" />
                        {errors.level3 && <p className="text-red-500 text-sm mt-1">{errors.level3.message}</p>}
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
