import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

interface ViewModalProps {
    open: boolean;
    onClose: () => void;
    selectedItem: any;
    selectedRowIndex: number;
    dataSource: 'input' | 'output';
}

const ViewModal: React.FC<ViewModalProps> = ({ 
    open, 
    onClose, 
    selectedItem, 
    selectedRowIndex, 
    dataSource 
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>View Details - Row {selectedRowIndex + 1}</DialogTitle>
            <DialogContent>
                {selectedItem && (
                    <div className="space-y-4">
                        {selectedItem.lead_data?.company_data?.map((data: any, index: number) => (
                            <div key={index} className="border-b pb-2">
                                <strong>{data.label}:</strong>
                                <div className="mt-1">
                                    {Array.isArray(data.value) 
                                        ? data.value.join(', ')
                                        : String(data.value || '–')
                                    }
                                </div>
                            </div>
                        ))}
                        <div className="border-b pb-2">
                            <strong>Qualification Status:</strong>
                            <div className="mt-1">
                                {selectedItem.lead_data?.qualification_status ? 'Qualified' : 'Not Qualified'}
                            </div>
                        </div>
                        {dataSource === 'output' && (
                            <>
                                <div className="border-b pb-2">
                                    <strong>CRM Sync Status:</strong>
                                    <div className="mt-1">{selectedItem.crmSync?.status || 'Pending'}</div>
                                </div>
                                <div className="border-b pb-2">
                                    <strong>Processed:</strong>
                                    <div className="mt-1">{selectedItem.processed ? 'Yes' : 'No'}</div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ViewModal;