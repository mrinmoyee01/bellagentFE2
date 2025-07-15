import React, { useState } from 'react';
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
import type { FieldOption } from './CandidateLinkedInProfileFieldSelection';
const THRESHOLD = 50;

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    data: Array<{ name: string; enrichedData?: any }>;
    selectedFields: Record<string, { enabled: boolean; selected: FieldOption[] }>;
}

export const EnrichWithLinkedInInsightTableModal: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
    data,
    selectedFields,
}) => {

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [expandedCells, setExpandedCells] = useState<Record<string, boolean>>({});
    const toggleCell = (id: string) =>
        setExpandedCells((prev) => ({ ...prev, [id]: !prev[id] }));

    const columns = Object.values(selectedFields)
        .filter((cfg) => cfg.enabled)
        .flatMap((cfg) =>
            cfg.selected.map((f) => ({
                key: f.key,
                label: f.label,
            }))
        );

    const rowsWithData = data
        .filter((row) => row.enrichedData)            // must have enrichedData
        .filter((row) =>
            columns.some(({ key }) => {
                const raw = get(row.enrichedData, key);
                if (raw == null) return false;
                if (Array.isArray(raw)) return raw.length > 0;
                if (typeof raw === "object") {
                    if ("year" in raw && "month" in raw && "day" in raw) return true;
                    return Object.keys(raw).length > 0;
                }
                return String(raw).trim() !== "";
            })
        );

    const handleSave = async () => {
        setIsSubmitting(true);
        try {
            await onSubmit();
        } finally {
            setIsSubmitting(false);
        }
    };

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

                                        const text = Array.isArray(rawValue)
                                            ? rawValue.join(', ')
                                            : rawValue ?? '-';

                                        const cellId = `${rowIdx}-${col.key}`;
                                        const isLong = text.length > THRESHOLD;
                                        const isExpanded = !!expandedCells[cellId];
                                        const displayText = isLong && !isExpanded
                                            ? text.slice(0, THRESHOLD) + '…'
                                            : text;

                                        return <TableCell key={col.key}>
                                            {displayText}
                                            {isLong && (
                                                <Button size="small" onClick={() => toggleCell(cellId)} >
                                                    {isExpanded ? 'Show less' : 'Show more'}
                                                </Button>
                                            )}
                                        </TableCell>;
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'center', p: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSave}>
                    {isSubmitting ? 'Saving…' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EnrichWithLinkedInInsightTableModal;
