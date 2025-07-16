import React from 'react';
import {
    Box,
    Grid,
    Card,
    CardHeader,
    CardContent,
    Chip,
    Button,
    Typography,
} from '@mui/material';
// use lucide-react for all icons
import { useGetCrmSyncNodesByAgentQuery } from '@/store/api/agentNodeApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useNavigate, useParams } from 'react-router-dom';
import { pagePaths } from '@/configs/pagePaths';

const AiAgentLogCards3: React.FC = () => {

    const { id: agentId } = useParams();
    const { data: nodes, isLoading, } = useGetCrmSyncNodesByAgentQuery(agentId!);
    const navigate = useNavigate();

    if (isLoading) return <div className="min-h-[400px] flex items-center justify-center">
        <SectionLazyLoader />
    </div>

    return (
        <Box p={4}>
            {/* Grid of cards */}
            <Grid container spacing={3}>
                {nodes && nodes.length > 0 ? (
                    nodes.map((node) => (
                        <Grid
                            size={{ xs: 12, sm: 6, md: 4 }}
                            key={node.id}
                        >
                            <Card>
                                {/* Node name and order */}
                                <CardHeader
                                    title={node.agent.name}
                                    subheader={`Run Id: ${node.id}`}
                                />
                                <CardContent>
                                    {/* Active/inactive */}
                                    <Chip
                                        label={node.isActive ? 'Active' : 'Inactive'}
                                        color={node.isActive ? 'success' : 'default'}
                                        sx={{ mr: 1 }}
                                    />
                                    {/* CRM integration name, if any */}
                                    {node.config.crmData?.name && (
                                        <Chip
                                            label={node.config.crmData.name}
                                            variant="outlined"
                                            sx={{ mr: 1 }}
                                        />
                                    )}
                                    {/* Created timestamp */}
                                    <Typography variant="caption" display="block" mt={1}>
                                        Created: {new Date(node.createdAt).toLocaleString()}
                                    </Typography>
                                    <Button onClick={() => navigate(pagePaths.aiAgent.showLogsTable3(node.id))} variant='contained'>View </Button>

                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                ) : (
                    <Grid
                        size={12}
                    >
                        <Typography textAlign="center">
                            No CRM sync nodes found.
                        </Typography>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};


export default AiAgentLogCards3