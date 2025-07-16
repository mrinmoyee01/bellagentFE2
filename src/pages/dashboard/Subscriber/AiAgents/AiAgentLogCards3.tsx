import React from 'react';
import {
    Box,
    Grid,
    Card,
    CardHeader,
    Avatar,
    IconButton,
    CardContent,
    Chip,
    Divider,
    CardActions,
    Button,
    TextField,
    InputAdornment,
    MenuItem,
    Typography,
} from '@mui/material';
// use lucide-react for all icons
import { Search, MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetCrmSyncNodesByAgentQuery } from '@/store/api/agentNodeApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useParams } from 'react-router-dom';

// define the shape of an agent item
interface Agent {
    id: number;
    name: string;
    avatarUrl: string;
    runId: string;
    timestamp?: string;
    duration?: string;
    status: 'success' | 'running' | 'failed';
}

const mockAgents: Agent[] = [
    {
        id: 1,
        name: 'Name 1',
        avatarUrl: '/images/user1.jpg',
        runId: 'version V1',
        timestamp: '10 Jan 25, 10:00AM',
        status: 'success',
    },
    {
        id: 2,
        name: 'Name 1',
        avatarUrl: '/images/user1.jpg',
        runId: 'version V2',
        duration: '3hr 45min',
        status: 'running',
    },
    // ...more agents
];

const AiAgentLogCards3: React.FC = () => {
    const [searchText, setSearchText] = React.useState('');
    const [sortBy, setSortBy] = React.useState('date');
    const [page, setPage] = React.useState(3);

    const { id: agentId } = useParams();
    const { data: nodes, isLoading, isError, error, } = useGetCrmSyncNodesByAgentQuery(agentId!);

    // filter & sort logic would go here...
    const filteredAgents = mockAgents;

    if (isLoading) return <div className="min-h-[400px] flex items-center justify-center">
        <SectionLazyLoader />
    </div>

    return (
        <Box p={4}>
            {/* Header with Search, Sort and New Agent button */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box display="flex" alignItems="center" gap={2}>
                    {/* Search input using lucide-react Search icon */}
                    <TextField
                        size="small"
                        placeholder="Search"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        }}
                    />
                    {/* Sort select */}
                    <TextField
                        size="small"
                        select
                        label="Sort By"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <MenuItem value="date">Date</MenuItem>
                        <MenuItem value="status">Status</MenuItem>
                        <MenuItem value="name">Name</MenuItem>
                    </TextField>
                </Box>
                {/* New Agent button */}
                <Button variant="contained" color="primary">
                    + New Agent
                </Button>
            </Box>

            {/* Agent cards grid */}
            <Grid container spacing={3}>
                {filteredAgents.map((agent) => (
                    <Grid size={{ sm: 6, md: 4, xs: 12 }} key={agent.id}>
                        <Card>
                            {/* Card header with avatar, name, runId, and menu using Lucide MoreVertical */}
                            <CardHeader
                                avatar={<Avatar src={agent.avatarUrl} />}
                                action={
                                    <IconButton>
                                        <MoreVertical size={20} />
                                    </IconButton>
                                }
                                title={<Typography variant="h6">{agent.name}</Typography>}
                                subheader={<Typography variant="body2">Run ID: {agent.runId}</Typography>}
                            />
                            <CardContent>
                                {/* display either timestamp or duration */}
                                {agent.timestamp && (
                                    <Chip label={agent.timestamp} variant="outlined" sx={{ mr: 1 }} />
                                )}
                                {agent.duration && (
                                    <Chip label={`Time: ${agent.duration}`} variant="outlined" sx={{ mr: 1 }} />
                                )}
                                {/* status chip */}
                                <Chip
                                    label={`Status: ${agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}`}
                                    color={
                                        agent.status === 'success'
                                            ? 'success'
                                            : agent.status === 'running'
                                                ? 'warning'
                                                : 'error'
                                    }
                                />
                            </CardContent>
                            <Divider />
                            <CardActions sx={{ justifyContent: 'center' }}>
                                <Button fullWidth>View</Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Pagination controls using Lucide chevrons */}
            <Box display="flex" justifyContent="center" alignItems="center" mt={4} gap={1}>
                <IconButton
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                >
                    <ChevronLeft size={20} />
                </IconButton>
                <Button variant="contained">{page}</Button>
                <IconButton onClick={() => setPage((p) => p + 1)}>
                    <ChevronRight size={20} />
                </IconButton>
            </Box>
        </Box>
    );
};


export default AiAgentLogCards3