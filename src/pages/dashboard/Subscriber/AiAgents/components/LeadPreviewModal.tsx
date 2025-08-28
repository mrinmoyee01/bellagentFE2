import React, { useMemo } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Typography } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import type { LeadData } from '@/store/api/aiApis';

export interface LeadRow {
    [key: string]: string;
}

// ModalProps now receives the raw company_list
interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    data: LeadData[][];
}

export const LeadPreviewModal: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
    data,
}) => {
    // Transform the nested array into an array of flat objects
    const rows: LeadRow[] = useMemo(() => {
        return data.map(fields =>
            fields.reduce((acc, { key, value }) => {
                acc[key] = value;
                return acc;
            }, {} as LeadRow)
        );
    }, [data]);

    // Compute the unique list of columns (keys) in the order they appear
    const columns: string[] = useMemo(() => {
        const seen = new Set<string>();
        data.forEach(fields =>
            fields.forEach(({ key }) => {
                if (!seen.has(key)) {
                    seen.add(key);
                }
            })
        );
        return Array.from(seen);
    }, [data]);

    // Map each key to its human-readable label
    const labels: Record<string, string> = useMemo(() => {
        return data
            .flat()
            .reduce((acc, { key, label }) => {
                acc[key] = label;
                return acc;
            }, {} as Record<string, string>);
    }, [data]);

    const isSubmitDisabled = rows.length === 0;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '796px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle className="pb-0">
                <div className="flex justify-center relative px-12 pb-4 pt-1 border-b-1 border-[#B9B9B9] dark:border-gray-600">
                    Preview Leads
                    {/* <button
                        type="button"
                        className="w-auto py-2 px-2 min-h-9.5 min-w-9.5 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center absolute top-0 right-0"
                    >
                        <img src="/images/icons/link-icon.svg" alt="" className="w-5.5 h-auto" />
                    </button> */}
                </div>
            </DialogTitle>

            <DialogContent className="!py-0">
                {isSubmitDisabled ? (
                    <Typography variant="body1" className="text-center text-red-600 py-8" > No data available to preview. Please check your data source and try again. </Typography>
                ) : (
                    <TableContainer className="max-h-100">
                        <Table stickyHeader aria-label="dynamic table" className="default">
                            <TableHead>
                                <TableRow>
                                    <TableCell className="text-nowrap">Sr No.</TableCell>
                                    {columns.map(key => (
                                        <TableCell key={key} className="text-nowrap">
                                            {labels[key] || key}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {rows.map((row, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>{idx + 1}</TableCell>
                                        {columns.map(key => (
                                            <TableCell key={key}>
                                                {/* If it's a link field, render as an anchor */}
                                                {key === 'link' ? (
                                                    <a
                                                        href={row[key]}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-brand-600 dark:text-[var(--brand-500)] hover:underline block break-all"
                                                    >
                                                        {row[key]}
                                                    </a>
                                                ) : (
                                                    <div className="min-w-30">{row[key]}</div>
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>

            <DialogActions className="!px-6 !pt-4 !pb-0  ">
                <div className="flex w-full !justify-center border-t-1 border-[#B9B9B9] dark:border-gray-600 py-4">
                    {rows.length !== 0 && <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={onSubmit}
                    >
                        Save
                    </button>}
                </div>
            </DialogActions>
        </Dialog>
    );
};