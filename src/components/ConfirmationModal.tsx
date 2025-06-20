import { type ReactNode } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";

interface ConfirmationDialogProps {
    open: boolean;
    title: string;
    description: ReactNode;
    confirmText?: string;
    cancelText?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmationModal = ({
    open,
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmationDialogProps) => (
    <Dialog
        open={open}
        onClose={onCancel}
        PaperProps={{ className: "rounded-lg p-4" }}
    >
        <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
        <DialogContent dividers>
            <Typography>{description}</Typography>
        </DialogContent>
        <DialogActions className="px-4 pb-4">
            <Button onClick={onCancel} variant="outlined" disabled={loading}>
                {cancelText}
            </Button>
            <Button
                onClick={onConfirm}
                variant="contained"
                color="error"
                disabled={loading}
            >
                {loading ? "Deleting…" : confirmText}
            </Button>
        </DialogActions>
    </Dialog>
);
