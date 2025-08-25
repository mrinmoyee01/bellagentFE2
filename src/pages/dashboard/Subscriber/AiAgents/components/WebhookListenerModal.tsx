import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { Copy } from "lucide-react";
import { toast } from "react-toastify";

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    webhookLink?: string;
}

export const WebhookListenerModal: React.FC<ModalProps> = ({ open, onClose, onSubmit, webhookLink }) => {
    // Local state for handling button disabled state
    const [submitting, setSubmitting] = useState(false);

    const payloadString = `{
    "message": "hi",
    "user_id": 1234,
    "user_name": "Souvik Mondal" // optional
}`;

    const copyUrl = () => {
        if (webhookLink) {
            navigator.clipboard.writeText(webhookLink);
            toast.success("URL copied successfully");
        }
    };
    const copyPayload = () => {
        navigator.clipboard.writeText(payloadString);
        toast.success("Payload copied successfully");
    };

    // Handler for Next button click
    const handleNext = () => {
        setSubmitting(true);
        onSubmit();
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
                    <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">{`URL (POST)`}</label>

                    <div className="relative">
                        <input
                            type="text"
                            value={webhookLink ?? ""}
                            readOnly
                            disabled
                            className="w-full h-11 pl-4 pr-10 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        />
                        <button
                            type="button"
                            onClick={copyUrl}
                            className="
                                absolute top-2 right-2
                                p-1.5
                                bg-gray-100 dark:bg-gray-700
                                border border-gray-300 dark:border-gray-600
                                rounded-full
                                hover:bg-gray-200 dark:hover:bg-gray-600
                                transition
                            "
                            title="Copy URL"
                        >
                            <Copy size={16} className="text-gray-500 hover:text-gray-700" />
                        </button>
                    </div>
                </div>

                {/* Static Payload Display */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">Payload</label>
                    <div className="relative">
                        <textarea
                            value={payloadString}
                            readOnly
                            disabled
                            rows={5}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                        <button
                            type="button"
                            onClick={copyPayload}
                            className="
                                absolute top-2 right-2
                                p-1.5
                                bg-gray-100 dark:bg-gray-700
                                border border-gray-300 dark:border-gray-600
                                rounded-full
                                hover:bg-gray-200 dark:hover:bg-gray-600
                                transition
                            "
                            title="Copy Payload"
                        >
                            <Copy size={16} className="text-gray-500 hover:text-gray-700" />
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">`user_name` is optional</p>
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
