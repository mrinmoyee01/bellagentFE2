import React from 'react';
import {
    Card,
    CardContent,
    Skeleton,
    Box
} from '@mui/material';

const FAQCardSkeleton = () => {
    return (
        <Card sx={{ 
            borderRadius: '12px',
            border: '1px solid var(--gray-200)',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            mb: 2
        }}>
            <CardContent sx={{ p: 3 }}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                        <div className="flex-1">
                            {/* Question skeleton */}
                            <Skeleton 
                                variant="text" 
                                width="85%" 
                                height={24}
                                animation="wave"
                                sx={{ 
                                    bgcolor: 'var(--gray-200)',
                                    mb: 1
                                }}
                            />
                            
                            {/* Category chip skeleton */}
                            <Skeleton 
                                variant="rounded" 
                                width={80} 
                                height={20}
                                animation="wave"
                                sx={{
                                    bgcolor: 'var(--gray-200)',
                                    borderRadius: '10px'
                                }}
                            />
                        </div>
                    </div>
                    
                    {/* Action button skeleton */}
                    <Skeleton 
                        variant="circular" 
                        width={28} 
                        height={28}
                        animation="wave"
                        sx={{ bgcolor: 'var(--gray-200)' }}
                    />
                </div>
            </CardContent>
        </Card>
    );
};

export default FAQCardSkeleton;