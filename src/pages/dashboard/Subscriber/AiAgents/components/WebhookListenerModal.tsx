import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: { url: string | undefined; payload: { user_id: string; message: string } }) => void;
    webhookLink?: string;
}

export const WebhookListenerModal: React.FC<ModalProps> = ({ open, onClose, onSubmit, webhookLink }) => {
    // Local state for handling button disabled state
    const [submitting, setSubmitting] = useState(false);

    // Handler for Next button click
    const handleNext = () => {
        setSubmitting(true);
        // Static payload shown to user and sent back
        const data = {
            url: webhookLink,
            payload: {
                user_id: "123",
                message: "abc",
            },
        };
        onSubmit(data);
        setSubmitting(false);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: "100%",
                    maxWidth: "598px",
                    borderRadius: "10px",
                },
            }}
        >
            <DialogTitle>Webhook listener</DialogTitle>
            <DialogContent>
                {/* Static URL Display */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">URL</label>
                    <input
                        type="text"
                        value={webhookLink ?? ""}
                        readOnly
                        disabled
                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                    />
                </div>

                {/* Static Payload Display */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">Payload</label>
                    <textarea
                        value={JSON.stringify({ user_id: "123", message: "abc" }, null, 2)}
                        readOnly
                        disabled
                        rows={5}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                </div>

                {/* Next Button */}
                <div className="flex justify-center">
                    <button
                        onClick={handleNext}
                        disabled={submitting}
                        className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                    >
                        {submitting ? "Processing ..." : "Next"}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
