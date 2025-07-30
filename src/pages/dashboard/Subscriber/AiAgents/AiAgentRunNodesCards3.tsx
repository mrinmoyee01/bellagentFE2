import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    CardActions,
    Typography,
    Button,
    CircularProgress,
    LinearProgress,
} from '@mui/material';
import { useGetFlowNodeRunsByFlowRunQuery } from '@/store/api/agentNodeApi';
import { pagePaths } from '@/configs/pagePaths';

const AiAgentRunNodesCards3: React.FC = () => {
    const { rundId, agentId } = useParams<{ rundId: string, agentId: string }>();
    const navigate = useNavigate();
    const { data: runs, isLoading, isError } = useGetFlowNodeRunsByFlowRunQuery(rundId!);

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">Error fetching flow node runs.</Typography>
            </Box>
        );
    }

    if (!runs || runs.length === 0) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography variant="h6">No flow node runs found.</Typography>
            </Box>
        );
    }

    return (
        <Box p={3}>
            <Grid container spacing={3}>
                {runs.map(run => (
                    <Grid key={run.id} size={{ xs: 12, sm: 6, md: 4 }} >
                        <Card elevation={3}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    {run.nodeKey}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Status: {run.status}
                                </Typography>
                                {run.errorMessage && (
                                    <Typography variant="body2" color="error">
                                        Error: {run.errorMessage}
                                    </Typography>
                                )}
                                <Box mt={2}>
                                    <LinearProgress variant="determinate" value={run.percentage} />
                                    <Typography variant="caption" color="textSecondary">
                                        Progress: {run.percentage}%
                                    </Typography>
                                </Box>
                                <Box mt={1}>
                                    <Typography variant="caption" color="textSecondary" display="block">
                                        Started: {new Date(run.startedAt).toLocaleString()}
                                    </Typography>
                                    {run.finishedAt && (
                                        <Typography variant="caption" color="textSecondary" display="block">
                                            Finished: {new Date(run.finishedAt).toLocaleString()}
                                        </Typography>
                                    )}
                                </Box>
                            </CardContent>
                            <CardActions>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    onClick={() => navigate(pagePaths.aiAgent.showNodeLogsTable3(rundId!, run.id, agentId!))}
                                >
                                    View Details
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default AiAgentRunNodesCards3;
