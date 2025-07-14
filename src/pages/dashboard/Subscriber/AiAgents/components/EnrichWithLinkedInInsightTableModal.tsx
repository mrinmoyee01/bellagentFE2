import React from 'react';
import { get } from 'lodash';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Button,
} from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    data: Array<{ name: string; enrichedData?: any }>;
    selectedFields: Record<string, { enabled: boolean; selected: string[] }>;
}

const labelMap: Record<string, string> = {
    'staff_count': 'Company Size',
    'industries': 'Industry',
    'funding.last_round.raised.amount': 'Funding Amount',
    'funding.last_round.lead_investors': 'Lead Investors',
    'description': 'LinkedIn Bio',
};

export const EnrichWithLinkedInInsightTableModal: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
    data,
    selectedFields,
}) => {
    const columns = Object.entries(selectedFields)
        .filter(([, cfg]) => cfg.enabled)
        .flatMap(([, cfg]) => cfg.selected)
        .map((key) => ({
            key,
            label: labelMap[key] ?? key,
        }));

    const rowsWithData = data.filter((row) => {
        return columns.some(({ key }) => {
            let raw = get(row.enrichedData, key);
            if (raw == null) return false;
            if (Array.isArray(raw)) return raw.length > 0;
            if (typeof raw === 'object') {
                // date‐like or other object
                if ('year' in raw && 'month' in raw && 'day' in raw) return true;
                return Object.keys(raw).length > 0;
            }
            // string or number
            return String(raw).trim() !== '';
        });
    });

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '1208px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Enrich With LinkedIn Insights</DialogTitle>
            <DialogContent>
                <TableContainer sx={{ maxHeight: 400 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>Sr No.</TableCell>
                                {columns.map((col) => (
                                    <TableCell key={col.key} className="text-nowrap">
                                        {col.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rowsWithData.map((row, rowIdx) => (
                                <TableRow key={rowIdx}>
                                    <TableCell>{rowIdx + 1}</TableCell>
                                    {columns.map((col) => {
                                        let rawValue = get(row.enrichedData, col.key);

                                        if (rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue)) {
                                            if ('year' in rawValue && 'month' in rawValue && 'day' in rawValue) {
                                                rawValue = `${rawValue.day}-${rawValue.month}-${rawValue.year}`;
                                            } else {
                                                rawValue = JSON.stringify(rawValue);
                                            }
                                        }

                                        const displayValue = Array.isArray(rawValue)
                                            ? rawValue.join(', ')
                                            : rawValue ?? '-';

                                        return <TableCell key={col.key}>{displayValue}</TableCell>;
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'center', p: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={onSubmit}>
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EnrichWithLinkedInInsightTableModal;
