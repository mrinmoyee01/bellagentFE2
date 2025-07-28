import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

interface DeleteModalProps {
    open: boolean;
    onClose: () => void;
    selectedItem: any;
    selectedRowIndex: number;
    onDeleteConfirm: () => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ 
    open, 
    onClose, 
    selectedItem, 
    selectedRowIndex, 
    onDeleteConfirm 
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Confirm Delete - Row {selectedRowIndex + 1}</DialogTitle>
            <DialogContent>
                <div className="mt-4">
                    <p>Are you sure you want to delete this item? This action cannot be undone.</p>
                    {selectedItem?.lead_data?.company_data?.find((d: any) => d.key === 'Company Name')?.value && (
                        <p className="mt-2 font-semibold">
                            Company: {selectedItem.lead_data.company_data.find((d: any) => d.key === 'Company Name')?.value}
                        </p>
                    )}
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onDeleteConfirm} variant="contained" color="error">Delete</Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteModal;