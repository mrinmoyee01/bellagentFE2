// src/components/WhatsAppLoginDialog.tsx
import React from 'react';
import { Dialog, DialogTitle, DialogContent, Button, TextField } from '@mui/material';

export interface WhatsAppLoginDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (phone: string) => void;
}

export const WhatsAppLoginDialog: React.FC<WhatsAppLoginDialogProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    const [phone, setPhone] = React.useState('');

    const handleSubmit = () => {
        onSubmit(phone);
        setPhone('');
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 328, borderRadius: 2 } }}
        >
            <DialogTitle>WhatsApp Login</DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    label="Enter Phone number"
                    placeholder="+1 000 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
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
