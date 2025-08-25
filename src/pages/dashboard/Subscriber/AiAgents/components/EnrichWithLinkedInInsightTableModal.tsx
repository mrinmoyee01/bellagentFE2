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
} from '@mui/material';
import { toast } from 'react-toastify';

import type { FieldOption } from './CandidateLinkedInProfileFieldSelection';
const THRESHOLD = 40;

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
    // Helper: extract all http/https links from a string
    const extractUrls = (input: string): string[] => {
        if (!input) return [];
        // basic URL matcher; good enough for preview purposes
        const matches = input.match(/https?:\/\/[^\s,")]+/gi);
        return matches ?? [];
    };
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
        if (!hasData) {
            toast.error("You can not proceed without data");
            return;
        }
        setIsSubmitting(true);
        try {
            await onSubmit();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDownloadCSV = () => {
        const csvHeaders = ['Sr No.', ...columns.map(col => col.label)];
        const csvRows = rowsWithData.map((row, rowIdx) => {
            const rowData = columns.map((col) => {
                let value = get(row.enrichedData, col.key);

                if (value && typeof value === 'object' && !Array.isArray(value)) {
                    if ('year' in value && 'month' in value && 'day' in value) {
                        value = `${value.day}-${value.month}-${value.year}`;
                    } else {
                        value = JSON.stringify(value);
                    }
                }

                return Array.isArray(value) ? value.join(', ') : value ?? '-';
            });

            return [rowIdx + 1, ...rowData];
        });

        const csvContent =
            [csvHeaders, ...csvRows]
                .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
                .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'enriched_linkedin_data.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const hasData = rowsWithData.length > 0;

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
            <DialogTitle>
                <div className="flex justify-center relative px-12">
                    Enrich With LinkedIn Insights
                    <button
                        onClick={handleDownloadCSV}
                        type="button"
                        className="w-auto py-2 px-2 min-h-9.5 min-w-9.5 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center absolute top-0 right-0"
                    >
                        <img src="/images/icons/link-icon.svg" alt="" className="w-5.5 h-auto" />
                    </button>
                </div>
            </DialogTitle>
            <DialogContent>
                <TableContainer sx={{ maxHeight: 400 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell className="text-nowrap">Sr No.</TableCell>
                                {columns.map((col) => (
                                    <TableCell key={col.key} className="text-nowrap">
                                        {col.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {hasData ? (
                                rowsWithData.map((row, rowIdx) => (
                                    <TableRow key={rowIdx}>
                                        <TableCell className="text-nowrap">{rowIdx + 1}</TableCell>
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

                                            // Check if this is a LinkedIn URL
                                            // const isLinkedInUrl = typeof text === 'string' && text.includes('linkedin.com');
                                            const urls = typeof text === 'string' ? extractUrls(text) : [];
                                            const hasUrl = urls.length > 0;

                                            return <TableCell key={col.key}>
                                                {hasUrl ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        {urls.length > 0 && (
                                                            <button
                                                                className="text-brand-600 font-semibold underline text-sm cursor-pointer"
                                                                onClick={() => window.open(urls[0], '_blank', 'noopener,noreferrer')}
                                                            >
                                                                Preview link
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : isLong ? (
                                                    <>
                                                        <div className="min-w-60 max-w-80 break-words">
                                                            {displayText}
                                                            &nbsp;<button onClick={() => toggleCell(cellId)} className="text-[12px] text-brand-600 font-semibold">
                                                                {isExpanded ? 'Less' : 'More '}
                                                            </button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="min-w-40">
                                                        {displayText}
                                                    </div>
                                                )}
                                            </TableCell>;
                                        })}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length + 1} align="center">
                                        No enriched data available to display.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'center', p: 2 }}>
                <button onClick={onClose} className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer mr-6">Cancel</button>
                <button disabled={isSubmitting} onClick={handleSave} className="inline-flex items-center justify-center min-w-25 sm:min-w-40 max-w-full py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">
                    {isSubmitting ? 'Saving…' : 'Save'}
                </button>
            </DialogActions>
        </Dialog>
    );
};

export default EnrichWithLinkedInInsightTableModal;