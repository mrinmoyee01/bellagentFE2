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
                <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Phone number</label>
                        <div>
                            <input
                            name=""
                            type="number"
                            placeholder="+1  000 000 0000"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                            appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={handleSubmit}>Submit</button>
                {/* <TextField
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
                </Button> */}
            </DialogContent>
        </Dialog>
    );
};
