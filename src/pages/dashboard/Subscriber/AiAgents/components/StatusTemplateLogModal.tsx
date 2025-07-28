import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button,
    Select, FormControl, InputLabel, MenuItem
} from '@mui/material';

interface StatusModalProps {
    open: boolean;
    onClose: () => void;
    selectedItem: any;
    selectedRowIndex: number;
    newStatus: string;
    setNewStatus: (status: string) => void;
    onStatusChange: () => void;
}

const StatusModal: React.FC<StatusModalProps> = ({ 
    open, 
    onClose, 
    // selectedItem, 
    selectedRowIndex, 
    newStatus, 
    setNewStatus, 
    onStatusChange 
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Change Status - Row {selectedRowIndex + 1}</DialogTitle>
            <DialogContent>
                <div className="mt-4">
                    <FormControl fullWidth>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={newStatus}
                            label="Status"
                            onChange={(e) => setNewStatus(e.target.value)}
                        >
                            <MenuItem value="qualified">Qualified</MenuItem>
                            <MenuItem value="unqualified">Not Qualified</MenuItem>
                            <MenuItem value="pending">Pending Review</MenuItem>
                        </Select>
                    </FormControl>
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onStatusChange} variant="contained">Update Status</Button>
            </DialogActions>
        </Dialog>
    );
};

export default StatusModal;