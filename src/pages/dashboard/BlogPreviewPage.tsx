// import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { 
    Box,
    Button,
    Typography,
    Card,
    CardMedia,
    Chip,
    Alert,
    CircularProgress
} from "@mui/material";

import { useGetBlogByIdQuery } from "@/store/api/blogApi";

const BlogPreviewPage = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    
    const { data: blogResponse, isLoading, error } = useGetBlogByIdQuery(id!, { 
        skip: !id 
    });

    const blog = blogResponse?.data;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getBannerImage = (images: string[]) => images[0] || "";

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
                <div className="flex items-center justify-center py-20">
                    <CircularProgress size={40} sx={{ color: 'var(--brand-600)' }} />
                    <Typography sx={{ ml: 2, color: 'var(--gray-600)' }}>
                        Loading blog preview...
                    </Typography>
                </div>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
                <div className="max-w-4xl mx-auto px-6 py-8">
                    <Alert 
                        severity="error" 
                        sx={{ 
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            color: '#DC2626',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            borderRadius: '8px'
                        }}
                    >
                        Error loading blog. Please try again.
                    </Alert>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
            {/* Header */}
            <div className="sticky top-0 bg-[var(--background)] dark:bg-[var(--background-dark)] border-b border-[var(--gray-200)] dark:border-gray-700 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                startIcon={<ArrowLeft className="w-4 h-4" />}
                                onClick={() => navigate('/dashboard/blog')}
                                variant="outlined"
                                size="small"
                                sx={{
                                    borderColor: 'var(--gray-300)',
                                    color: 'var(--gray-600)',
                                    '&:hover': {
                                        borderColor: 'var(--gray-400)',
                                        backgroundColor: 'var(--gray-50)'
                                    },
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    borderRadius: '8px'
                                }}
                            >
                                Back to Blogs
                            </Button>
                            <Typography variant="h6" fontWeight={600} sx={{ color: 'var(--foreground)' }}>
                                Blog Preview
                            </Typography>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-6 py-8">
                <Card sx={{
                    borderRadius: '12px',
                    border: '1px solid var(--gray-200)',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                    {/* Article Header */}
                    {getBannerImage(blog.images) && (
                        <CardMedia
                            component="img"
                            height={300}
                            image={getBannerImage(blog.images)}
                            alt={blog.title}
                            sx={{
                                borderRadius: '12px 12px 0 0'
                            }}
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "/images/placeholder-blog.jpg";
                            }}
                        />
                    )}
                    
                    {/* Article Content */}
                    <Box sx={{ p: 4 }}>
                        <div className="mb-4">
                            <Chip 
                                label={blog.category} 
                                sx={{
                                    backgroundColor: 'var(--brand-50)',
                                    color: 'var(--brand-700)',
                                    border: '1px solid var(--brand-200)',
                                    fontWeight: 500
                                }}
                            />
                        </div>
                        
                        <Typography 
                            variant="h3" 
                            component="h1" 
                            sx={{ 
                                fontWeight: 700,
                                color: 'var(--foreground)',
                                mb: 3,
                                lineHeight: 1.2
                            }}
                        >
                            {blog.title}
                        </Typography>
                        
                        <div className="flex items-center gap-4 mb-6 text-[var(--gray-600)] text-sm">
                            <span className="font-medium">By {blog.authorName}</span>
                            <span>•</span>
                            <span>{formatDate(blog.createdAt)}</span>
                            {blog.updatedAt !== blog.createdAt && (
                                <>
                                    <span>•</span>
                                    <span>Updated {formatDate(blog.updatedAt)}</span>
                                </>
                            )}
                        </div>
                        
                        <Box 
                            sx={{ 
                                '& *': { fontFamily: 'inherit !important' },
                                lineHeight: 1.7,
                                fontSize: '16px',
                                color: 'var(--gray-700)',
                                '& h1, & h2, & h3, & h4, & h5, & h6': {
                                    color: 'var(--foreground)',
                                    fontWeight: 600,
                                    marginTop: '1.5em',
                                    marginBottom: '0.5em'
                                },
                                '& p': {
                                    marginBottom: '1em'
                                },
                                '& ul, & ol': {
                                    marginLeft: '1.5em',
                                    marginBottom: '1em'
                                },
                                '& blockquote': {
                                    borderLeft: '4px solid var(--brand-500)',
                                    paddingLeft: '1em',
                                    margin: '1em 0',
                                    fontStyle: 'italic',
                                    color: 'var(--gray-600)'
                                },
                                '& code': {
                                    backgroundColor: 'var(--gray-100)',
                                    padding: '0.2em 0.4em',
                                    borderRadius: '4px',
                                    fontSize: '0.9em',
                                    color: 'var(--gray-800)'
                                },
                                '& pre': {
                                    backgroundColor: 'var(--gray-100)',
                                    padding: '1em',
                                    borderRadius: '8px',
                                    overflow: 'auto',
                                    marginBottom: '1em'
                                }
                            }}
                            dangerouslySetInnerHTML={{ 
                                __html: blog.description
                            }}
                        />
                    </Box>
                </Card>
            </div>
        </div>
    );
};

export default BlogPreviewPage;