// src/components/ConfigureAnalyzerDialog.tsx
import React from 'react';
import { Dialog, DialogTitle, DialogContent, Button, TextField } from '@mui/material';

export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    prompt: string;
    onClose: () => void;
    onSubmit: (newPrompt: string) => void;
}

export const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({
    open,
    prompt,
    onClose,
    onSubmit,
}) => {
    const [value, setValue] = React.useState(prompt);

    React.useEffect(() => {
        if (open) setValue(prompt);
    }, [open, prompt]);

    const handleSubmit = () => {
        onSubmit(value);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 984, borderRadius: 2 } }}
        >
            <DialogTitle>Configure your AI Analyzer</DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    multiline
                    minRows={8}
                    variant="outlined"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    margin="normal"
                />
                <Button
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={handleSubmit}
                >
                    Submit
                </Button>
            </DialogContent>
        </Dialog>
    );
};
