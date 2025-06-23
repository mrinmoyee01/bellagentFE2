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
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '984px',
                    borderRadius: '10px',
                }
            }}
        >
            <DialogTitle>Configure your AI Analyzer</DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                    <div>
                        <div className="w-full h-86 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap">{value}</pre>
                        </div>
                    </div>
                </div>
                <div className="flex justify-center">
                    <button
                    type="submit"
                    className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={handleSubmit}>Submit</button>
                </div>
                {/* <TextField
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
                </Button> */}
            </DialogContent>
        </Dialog>
    );
};
