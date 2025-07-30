import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Paper,
    Radio,
    RadioGroup,
    FormControlLabel,
} from '@mui/material';
import { useGetFlowNodeRunQuery } from '@/store/api/agentNodeApi';

const AiAgentLogsTable3: React.FC = () => {
    const { nodeId: flowNodeRunId } = useParams<{ nodeId: string }>();
    const { data: run, isLoading, isError } = useGetFlowNodeRunQuery(flowNodeRunId!);

    const [mode, setMode] = useState<'input' | 'output'>('input');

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

    // prepare a flat array of records and column definitions based on mode
    const { records, columns } = useMemo(() => {
        if (mode === 'input') {
            // each row is an array of { key, label, value }
            const input = run.inputData || [];
            // collect column order & labels
            const colMap = new Map<string, string>();
            input.forEach(row =>
                row.forEach(cell => colMap.set(cell.key, cell.label))
            );
            const cols = Array.from(colMap.entries()).map(([key, label]) => ({ key, label }));

            // flatten each row into an object { [key]: value }
            const recs = input.map(row =>
                row.reduce((acc, cell) => {
                    acc[cell.key] = cell.value;
                    return acc;
                }, {} as Record<string, any>)
            );

            return { records: recs, columns: cols };
        } else {
            // outputData.enrichedCompanies → each has { link, enrichedData: { ... } }
            const out = run.outputData?.enrichedCompanies || [];
            // gather all enrichedData keys
            const colMap = new Map<string, string>();
            out.forEach((item: any) => {
                // include the original link
                colMap.set('link', 'Link');
                Object.keys(item.enrichedData || {}).forEach(k => {
                    colMap.set(k, k);
                });
            });
            const cols = Array.from(colMap.entries()).map(([key, label]) => ({ key, label }));

            // flatten enrichedData + link into row objects
            const recs = out.map((item: any) => ({
                link: item.link,
                ...item.enrichedData,
            }));

            return { records: recs, columns: cols };
        }
    }, [mode, run.inputData, run.outputData]);

    return (
        <Box>
            {/* Radio toggle */}
            <Box mb={2}>
                <RadioGroup
                    row
                    value={mode}
                    onChange={e => setMode(e.target.value as 'input' | 'output')}
                >
                    <FormControlLabel value="input" control={<Radio />} label="Input Data" />
                    <FormControlLabel value="output" control={<Radio />} label="Output Data" />
                </RadioGroup>
            </Box>

            {/* Data table */}
            <TableContainer component={Paper}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            {columns.map(col => (
                                <TableCell key={col.key} sx={{ fontWeight: 'bold' }}>
                                    {col.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {records.map((row: any, rowIndex: number) => (
                            <TableRow key={rowIndex}>
                                {columns.map(col => {
                                    const raw = row[col.key];
                                    let display: React.ReactNode;

                                    if (raw === null || raw === undefined) {
                                        display = '–';
                                    } else if (typeof raw === 'object') {
                                        display = (
                                            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                                {JSON.stringify(raw, null, 2)}
                                            </pre>
                                        );
                                    } else {
                                        display = String(raw);
                                    }

                                    return (
                                        <TableCell key={col.key} sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'pre-wrap' }}>
                                            {display}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default AiAgentLogsTable3;
