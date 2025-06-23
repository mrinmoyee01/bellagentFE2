// src/components/AutomateCrmDialog.tsx
import React from 'react';
import { Dialog, DialogTitle, DialogContent, Button, TextField } from '@mui/material';

export interface AutomateCrmDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (email: string) => void;
}

export const AutomateCrmDialog: React.FC<AutomateCrmDialogProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    const [email, setEmail] = React.useState('');

    const handleSubmit = () => {
        onSubmit(email);
        setEmail('');
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 328, borderRadius: 2 } }}
        >
            <DialogTitle>Automate CRM Record</DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Email Address </label>
                    <div>
                        <input
                        name=""
                        type="text"
                        placeholder="Email"
                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                    </div>
                </div>
                <button
                    type="submit"
                    className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={handleSubmit}>Submit</button>
                {/* <TextField
                    fullWidth
                    label="Enter Email Address"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    margin="normal"
                    variant="outlined"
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
