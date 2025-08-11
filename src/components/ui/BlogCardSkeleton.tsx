import React from 'react';
import {
    Card,
    CardContent,
    Skeleton,
    Box
} from '@mui/material';

const BlogCardSkeleton = () => {
    return (
        <Card sx={{ 
            height: 350,
            borderRadius: '12px',
            border: '1px solid var(--gray-200)',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
        }}>
            {/* Image Skeleton */}
            <Skeleton 
                variant="rectangular" 
                height={200}
                animation="wave"
                sx={{
                    bgcolor: 'var(--gray-100)'
                }}
            />
            
            {/* Content Skeleton */}
            <CardContent sx={{ height: 150, p: 3 }}>
                <div className="flex items-start justify-between mb-2">
                    {/* Category skeleton */}
                    <Skeleton 
                        variant="rounded" 
                        width={80} 
                        height={24}
                        animation="wave"
                        sx={{
                            bgcolor: 'var(--gray-200)',
                            borderRadius: '12px'
                        }}
                    />
                    {/* Action buttons skeleton */}
                    <div className="flex items-center gap-1">
                        <Skeleton 
                            variant="rounded" 
                            width={32} 
                            height={20}
                            animation="wave"
                            sx={{ bgcolor: 'var(--gray-200)' }}
                        />
                        <Skeleton 
                            variant="circular" 
                            width={28} 
                            height={28}
                            animation="wave"
                            sx={{ bgcolor: 'var(--gray-200)' }}
                        />
                    </div>
                </div>
                
                {/* Title skeleton */}
                <Skeleton 
                    variant="text" 
                    width="100%" 
                    height={28}
                    animation="wave"
                    sx={{ 
                        bgcolor: 'var(--gray-200)',
                        mb: 1
                    }}
                />
                <Skeleton 
                    variant="text" 
                    width="75%" 
                    height={28}
                    animation="wave"
                    sx={{ 
                        bgcolor: 'var(--gray-200)',
                        mb: 2
                    }}
                />
                
                {/* Description skeleton */}
                <Skeleton 
                    variant="text" 
                    width="100%" 
                    height={20}
                    animation="wave"
                    sx={{ 
                        bgcolor: 'var(--gray-100)',
                        mb: 0.5
                    }}
                />
                <Skeleton 
                    variant="text" 
                    width="60%" 
                    height={20}
                    animation="wave"
                    sx={{ 
                        bgcolor: 'var(--gray-100)',
                        mb: 2
                    }}
                />
                
                {/* Footer skeleton */}
                <div className="flex items-center justify-between">
                    <Skeleton 
                        variant="text" 
                        width={100} 
                        height={16}
                        animation="wave"
                        sx={{ bgcolor: 'var(--gray-200)' }}
                    />
                    <Skeleton 
                        variant="text" 
                        width={80} 
                        height={16}
                        animation="wave"
                        sx={{ bgcolor: 'var(--gray-200)' }}
                    />
                </div>
            </CardContent>
        </Card>
    );
};

export default BlogCardSkeleton;