import { Dialog, DialogTitle, DialogContent } from "@mui/material";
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
    onSubmit: (resp: ModalResponse) => void;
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

    // reset when opened
    useEffect(() => {
        if (open) {
            reset({ threshold: "0.7", level1: "", level2: "", level3: "" });
        }
    }, [open, reset]);

    const onFormSubmit = handleSubmit((data) => {
        try {
            setSubmitting(true);
            const payload: ModalResponse = { threshold: data.threshold };
            if (data.level1?.trim()) payload.level1 = data.level1.trim();
            if (data.level2?.trim()) payload.level2 = data.level2.trim();
            if (data.level3?.trim()) payload.level3 = data.level3.trim();
            onSubmit(payload);
        } finally {
            setSubmitting(false);
        }
    });

    useEffect(() => {
        if (open && initialData) {
            reset({
                threshold: initialData.threshold,
                level1: initialData.level1 ?? "",
                level2: initialData.level2 ?? "",
                level3: initialData.level3 ?? "",
            });
        }
    }, [open, initialData]);

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Instruct your AI Agent</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate className="space-y-4 pt-2">
                    {/* threshold */}
                    <div className="mb-6">
                        <div className="w-full px-4 py-2 border rounded bg-white dark:bg-neutral-700 text-sm leading-relaxed">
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

                    {/* level1 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 1</label>
                        <input type="text" {...register("level1")} placeholder="Type Level 1..." className="w-full px-3 py-2 border rounded" />
                    </div>

                    {/* level2 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 2</label>
                        <input type="text" {...register("level2")} placeholder="Type Level 2..." className="w-full px-3 py-2 border rounded" />
                    </div>

                    {/* level3 */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Level 3</label>
                        <input type="text" {...register("level3")} placeholder="Type Level 3..." className="w-full px-3 py-2 border rounded" />
                    </div>

                    <button type="submit" disabled={isSubmitting || submitting} className="w-full py-2 bg-brand-600 text-white rounded">
                        {isSubmitting || submitting ? "Saving…" : "Save"}
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
