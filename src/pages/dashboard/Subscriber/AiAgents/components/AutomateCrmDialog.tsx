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
                <TextField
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
                </Button>
            </DialogContent>
        </Dialog>
    );
};
