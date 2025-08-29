import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Typography,
    CircularProgress,
    LinearProgress,
} from '@mui/material';

import { useGetFlowNodeRunsByFlowRunQuery } from '@/store/api/agentNodeApi';
import { pagePaths } from '@/configs/pagePaths';
import BackButton from '@/components/ui/BackButton';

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
        <Box >
            <BackButton />
            <div className='flex flex-wrap -m-2 lg:-m-4'>
                {runs.map((run, idx) => (
                    <div key={idx} className='flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4'>
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-3 lg:p-5.5">
                            <div className="inline-flex flex-col gap-1">
                                <div
                                    className='text-gray-900 dark:text-white text-md xl:text-lg font-semibold text-wrap-force'>
                                    {run.nodeKey}
                                </div>
                                <div className='text-success-700 text-sm font-semibold'>
                                    Status: {run.status}
                                </div>
                            </div>
                            {/* {run.errorMessage && (
                                <Typography variant="body2" color="error">
                                    Error: {run.errorMessage}
                                </Typography>
                            )} */}
                            <Box mt={2}>
                                <LinearProgress variant="determinate" value={run.percentage} className='rounded-xl' />
                                <div className='text-sm font-medium text-gray-800 dark:text-white'>
                                    Progress: {run.percentage}%
                                </div>
                            </Box>
                            <Box className="flex flex-col items-start gap-2 mt-4">
                                <div className='text-gray-600 dark:text-white text-sm text-center
                                     bg-gray-100 dark:bg-gray-600 rounded rounded-full px-3 py-2.5 flex-1'>
                                    Started: {new Date(run.startedAt).toLocaleString()}
                                </div>
                                {run.finishedAt && (
                                    <div className='text-gray-600 dark:text-white text-sm text-center 
                                        bg-gray-100 dark:bg-gray-600 rounded rounded-full px-3 py-2.5 flex-1'>
                                        Finished: {new Date(run.finishedAt).toLocaleString()}
                                    </div>
                                )}
                            </Box>
                            <div className="mt-auto"></div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 
                                my-5"></div>
                            <button type='button'
                                className='w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none'
                                onClick={() => navigate(pagePaths.aiAgent.showNodeLogsTable3(rundId!, run.id, agentId!))}
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </Box>
    );
};

export default AiAgentRunNodesCards3;
