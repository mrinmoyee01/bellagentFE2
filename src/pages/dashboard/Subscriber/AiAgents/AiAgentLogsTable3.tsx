import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';

import { useGetFlowNodeRunQuery } from '@/store/api/agentNodeApi';
import JsonViewer from '@/components/ui/JsonViewer';
import BackButton from '@/components/ui/BackButton';

const flattenObject = (obj: any, parentKey = ''): [string, string][] => {
    if (obj === null || obj === undefined) {
        return [[parentKey, '']];
    }
    if (typeof obj !== 'object') {
        return [[parentKey, String(obj)]];
    }

    const entries: [string, string][] = [];
    for (const [key, value] of Object.entries(obj)) {
        const newKey = parentKey ? `${parentKey}.${key}` : key;
        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
            // recurse into plain objects
            entries.push(...flattenObject(value, newKey));
        } else if (Array.isArray(value)) {
            // arrays: stringify
            entries.push([newKey, JSON.stringify(value)]);
        } else {
            entries.push([newKey, String(value)]);
        }
    }
    return entries;
};

const AiAgentLogsTable3: React.FC = () => {
    const { nodeId: flowNodeRunId } = useParams<{ nodeId: string }>();
    const { data: run, isLoading, isError } = useGetFlowNodeRunQuery(flowNodeRunId!);

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalKey, setModalKey] = useState<string>('');
    const [modalValue, setModalValue] = useState<any>(null);

    // Show data handler
    const handleShowData = (key: string, fullValue: any) => {
        setModalKey(key);
        setModalValue(fullValue);
        setModalOpen(true);
    };
    const handleClose = () => setModalOpen(false);

    // Download CSV of the modalValue
    const handleDownloadCsv = () => {
        const flat = flattenObject(modalValue);
        // build CSV string
        const csvLines = [['Field', 'Value'], ...flat].map(
            ([k, v]) => `"${k.replace(/"/g, '""')}","${v.replace(/"/g, '""')}"`
        );
        const csv = csvLines.join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.setAttribute('download', `${modalKey}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !run) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">
                    {isError ? 'Error fetching run details.' : 'No data available.'}
                </Typography>
            </Box>
        );
    }

    // Flatten the run object into key/value pairs
    const entries = Object.entries(run);

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                <div className="relative pl-9.5 min-h-9">
                    <BackButton />
                </div>
            </div>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow>
                            {entries.map(([key]) => (
                                <TableCell key={key}>
                                    {key}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow>
                            {entries.map(([key, value]) => {
                                // stringify any non-primitive
                                const rawString =
                                    value === null || value === undefined
                                        ? ''
                                        : typeof value === 'object'
                                            ? JSON.stringify(value, null, 2)
                                            : String(value);

                                // special case: inputData/outputData always get Show data btn
                                if (key === 'inputData' || key === 'outputData') {
                                    return (
                                        <TableCell key={key}>
                                            <button
                                                onClick={() => handleShowData(key, value)}
                                                className="py-1 px-3 min-h-7 bg-brand-600 hover:bg-[var(--brand-500)] text-xs text-white font-semibold rounded-[8px] transition cursor-pointer outline-none whitespace-nowrap"
                                            >
                                                Show data
                                            </button>
                                        </TableCell>
                                    );
                                }

                                // for everything else, truncate at 100 chars
                                const isLong = rawString.length > 100;
                                const displayText = isLong
                                    ? rawString.slice(0, 100) + '…'
                                    : rawString;

                                return (
                                    <TableCell
                                        key={key}
                                        sx={{
                                            whiteSpace: 'pre-wrap',
                                            maxWidth: 300,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}
                                    >
                                        {rawString === '' ? (
                                            '–'
                                        ) : (
                                            <>
                                                <Typography component="span">{displayText}</Typography>
                                                {isLong && (
                                                    <Button
                                                        size="small"
                                                        onClick={() => handleShowData(key, value)}
                                                        sx={{ ml: 1, textTransform: 'none' }}
                                                    >
                                                        Show more
                                                    </Button>
                                                )}
                                            </>
                                        )}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Modal to show full data */}
            <Dialog open={modalOpen} onClose={handleClose} fullWidth maxWidth="md">
                <DialogTitle>{modalKey}</DialogTitle>
                <DialogContent dividers>
                    {/* <Box
                        component="pre"
                        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', m: 0 }}
                    >
                        {typeof modalValue === 'object'
                            ? JSON.stringify(modalValue, null, 2)
                            : String(modalValue)}
                    </Box> */}
                    <div className="max-h-[70vh] overflow-auto">
                        <JsonViewer data={modalValue} collapsed={1} />
                    </div>
                </DialogContent>
                <DialogActions>
                    <div className="w-full flex gap-4 items-center">
                        <div className="w-1/2">
                            <button className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer" onClick={handleClose}>Close</button>
                        </div>
                        <div className="w-1/2 flex justify-end">
                            <button className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none" onClick={handleDownloadCsv}>Download CSV</button>
                        </div>

                    </div>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default AiAgentLogsTable3;
