import React from 'react';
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
    Paper
} from '@mui/material';
import { useGetFlowNodeRunQuery } from '@/store/api/agentNodeApi';

const AiAgentLogsTable3: React.FC = () => {
    const { nodeId: flowNodeRunId } = useParams<{ nodeId: string }>();
    const { data: run, isLoading, isError } = useGetFlowNodeRunQuery(flowNodeRunId!);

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
        <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
                <TableHead>
                    <TableRow>
                        {entries.map(([key]) => (
                            <TableCell key={key} sx={{ fontWeight: 'bold' }}>
                                {key}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow>
                        {entries.map(([key, value]) => {
                            let display: React.ReactNode;
                            if (value === null || value === undefined) {
                                display = '–';
                            } else if (typeof value === 'object') {
                                display = <pre style={{ margin: 0 }}>{JSON.stringify(value, null, 2)}</pre>;
                            } else {
                                display = String(value);
                            }
                            return <TableCell key={key}>{display}</TableCell>;
                        })}
                    </TableRow>
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default AiAgentLogsTable3;
