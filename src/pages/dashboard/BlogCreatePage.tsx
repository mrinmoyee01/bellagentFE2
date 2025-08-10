import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, X, Upload, Eye } from "lucide-react";
import { 
    Box,
    Button,
    TextField,
    Select,
    MenuItem as MuiMenuItem,
    FormControl,
    InputLabel,
    Paper,
    Typography,
    Grid,
    Card,
    CardMedia,
    IconButton,
    Alert,
    CircularProgress,
    Chip
} from "@mui/material";
import { useCreateBlogMutation, type BlogFormData } from "@/store/api/blogApi";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { usePermissions } from "@/hooks/usePermissions";

const BlogCreatePage = () => {
    const navigate = useNavigate();
    const [createBlog, { isLoading: isCreating, error }] = useCreateBlogMutation();
    
    // Permissions
    const { getResourcePermissions } = usePermissions();
    const blogPermissions = getResourcePermissions('admin-blog');

    const [formData, setFormData] = useState<BlogFormData>({
        title: "",
        description: "",
        images: ["", ""],
        authorName: "",
        category: ""
    });

    const [showPreview, setShowPreview] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    // Redirect if user doesn't have permission to create blogs
    useEffect(() => {
        if (!blogPermissions.canCreate) {
            navigate('/dashboard/blog');
        }
    }, [blogPermissions.canCreate, navigate]);

    const validateForm = () => {
        const errors: Record<string, string> = {};

        if (!formData.title.trim()) {
            errors.title = "Title is required";
        }

        if (!formData.description.trim() || formData.description === '<br>' || formData.description === '<p><br></p>') {
            errors.description = "Description is required";
        }

        if (!formData.authorName.trim()) {
            errors.authorName = "Author name is required";
        }

        if (!formData.category.trim()) {
            errors.category = "Category is required";
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const blogData = {
                ...formData,
                images: formData.images.filter(img => img.trim() !== "")
            };

            await createBlog(blogData).unwrap();
            navigate('/dashboard/blog');
        } catch (error) {
            console.error('Error creating blog:', error);
        }
    };

    const handleSaveDraft = () => {
        // Implement draft saving logic here
        console.log('Saving draft...');
    };

    const getBannerImage = () => formData.images[0] || "";
    const getThumbnailImage = () => formData.images[1] || formData.images[0] || "";

    const categories = [
        "Backend",
        "Frontend", 
        "DevOps",
        "Mobile",
        "AI/ML",
        "Database",
        "Security",
        "Testing",
        "Design",
        "Other"
    ];

    if (showPreview) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
                    <div className="max-w-4xl mx-auto px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Button
                                    startIcon={<ArrowLeft className="w-4 h-4" />}
                                    onClick={() => setShowPreview(false)}
                                    variant="outlined"
                                    size="small"
                                >
                                    Back to Edit
                                </Button>
                                <Typography variant="h6" fontWeight={600}>
                                    Preview
                                </Typography>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-4xl mx-auto px-6 py-8">
                    <Card>
                        {getBannerImage() && (
                            <CardMedia
                                component="img"
                                height={300}
                                image={getBannerImage()}
                                alt={formData.title}
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        )}
                        <Box sx={{ p: 4 }}>
                            <div className="flex items-center gap-2 mb-4">
                                {formData.category && (
                                    <Chip label={formData.category} color="primary" variant="outlined" />
                                )}
                            </div>
                            <Typography variant="h3" component="h1" gutterBottom fontWeight={700}>
                                {formData.title || "Blog Title"}
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                By {formData.authorName || "Author Name"}
                            </Typography>
                            <Box 
                                sx={{ 
                                    '& *': { fontFamily: 'inherit !important' },
                                    lineHeight: 1.7,
                                    fontSize: '16px'
                                }}
                                dangerouslySetInnerHTML={{ 
                                    __html: formData.description || "<p>Your blog content will appear here...</p>" 
                                }}
                            />
                        </Box>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                startIcon={<ArrowLeft className="w-4 h-4" />}
                                onClick={() => navigate('/dashboard/blog')}
                                variant="outlined"
                                size="small"
                            >
                                Back to Blogs
                            </Button>
                            <Typography variant="h5" fontWeight={600}>
                                Create New Blog
                            </Typography>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <Button
                                startIcon={<Eye className="w-4 h-4" />}
                                onClick={() => setShowPreview(true)}
                                variant="outlined"
                                size="small"
                            >
                                Preview
                            </Button>
                            <Button
                                startIcon={<Save className="w-4 h-4" />}
                                onClick={handleSaveDraft}
                                variant="outlined"
                                size="small"
                                sx={{ display: 'none' }} // Hide for now
                            >
                                Save Draft
                            </Button>
                            <Button
                                startIcon={isCreating ? <CircularProgress size={16} /> : <Upload className="w-4 h-4" />}
                                onClick={handleSubmit}
                                variant="contained"
                                disabled={isCreating}
                                sx={{
                                    bgcolor: '#3B82F6',
                                    '&:hover': { bgcolor: '#2563EB' },
                                    textTransform: 'none',
                                    fontWeight: 600
                                }}
                            >
                                {isCreating ? 'Publishing...' : 'Publish'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        Error creating blog. Please try again.
                    </Alert>
                )}

                <Grid container spacing={6}>
                    {/* Main Editor */}
                    <Grid item xs={12} lg={8}>
                        <div className="space-y-6">
                            {/* Title */}
                            <Paper elevation={1} sx={{ p: 3 }}>
                                <TextField
                                    fullWidth
                                    label="Blog Title"
                                    placeholder="Enter an engaging title for your blog..."
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    error={!!validationErrors.title}
                                    helperText={validationErrors.title}
                                    sx={{
                                        '& .MuiInputBase-input': {
                                            fontSize: '1.25rem',
                                            fontWeight: 600
                                        }
                                    }}
                                />
                            </Paper>

                            {/* Rich Text Editor */}
                            <Paper elevation={1}>
                                <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Content
                                    </Typography>
                                    {validationErrors.description && (
                                        <Typography variant="caption" color="error">
                                            {validationErrors.description}
                                        </Typography>
                                    )}
                                </Box>
                                <RichTextEditor
                                    value={formData.description}
                                    onChange={(value) => setFormData({ ...formData, description: value })}
                                    placeholder="Write your blog content here... Use the toolbar above to format your text."
                                    minHeight={400}
                                />
                            </Paper>
                        </div>
                    </Grid>

                    {/* Sidebar */}
                    <Grid item xs={12} lg={4}>
                        <div className="space-y-6">
                            {/* Author & Category */}
                            <Paper elevation={1} sx={{ p: 3 }}>
                                <Typography variant="h6" gutterBottom fontWeight={600}>
                                    Blog Details
                                </Typography>
                                <div className="space-y-4">
                                    <TextField
                                        fullWidth
                                        label="Author Name"
                                        value={formData.authorName}
                                        onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                                        error={!!validationErrors.authorName}
                                        helperText={validationErrors.authorName}
                                        size="small"
                                    />
                                    <FormControl 
                                        fullWidth 
                                        size="small"
                                        error={!!validationErrors.category}
                                    >
                                        <InputLabel>Category</InputLabel>
                                        <Select
                                            value={formData.category}
                                            label="Category"
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            {categories.map((category) => (
                                                <MuiMenuItem key={category} value={category}>
                                                    {category}
                                                </MuiMenuItem>
                                            ))}
                                        </Select>
                                        {validationErrors.category && (
                                            <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                                                {validationErrors.category}
                                            </Typography>
                                        )}
                                    </FormControl>
                                </div>
                            </Paper>

                            {/* Images */}
                            <Paper elevation={1} sx={{ p: 3 }}>
                                <Typography variant="h6" gutterBottom fontWeight={600}>
                                    Images
                                </Typography>
                                <div className="space-y-4">
                                    <div>
                                        <TextField
                                            fullWidth
                                            label="Banner Image URL"
                                            placeholder="https://example.com/banner.jpg"
                                            value={formData.images[0]}
                                            onChange={(e) => setFormData({ 
                                                ...formData, 
                                                images: [e.target.value, formData.images[1]] 
                                            })}
                                            size="small"
                                            helperText="This will be the main banner image"
                                        />
                                        {getBannerImage() && (
                                            <Box sx={{ mt: 2 }}>
                                                <img 
                                                    src={getBannerImage()}
                                                    alt="Banner preview"
                                                    style={{
                                                        width: '100%',
                                                        height: '120px',
                                                        objectFit: 'cover',
                                                        borderRadius: '8px',
                                                        border: '1px solid #e0e0e0'
                                                    }}
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.style.display = 'none';
                                                    }}
                                                />
                                            </Box>
                                        )}
                                    </div>

                                    <div>
                                        <TextField
                                            fullWidth
                                            label="Thumbnail Image URL"
                                            placeholder="https://example.com/thumbnail.jpg"
                                            value={formData.images[1]}
                                            onChange={(e) => setFormData({ 
                                                ...formData, 
                                                images: [formData.images[0], e.target.value] 
                                            })}
                                            size="small"
                                            helperText="Optional: Different image for card thumbnail"
                                        />
                                        {getThumbnailImage() && formData.images[1] && (
                                            <Box sx={{ mt: 2 }}>
                                                <img 
                                                    src={getThumbnailImage()}
                                                    alt="Thumbnail preview"
                                                    style={{
                                                        width: '100%',
                                                        height: '80px',
                                                        objectFit: 'cover',
                                                        borderRadius: '8px',
                                                        border: '1px solid #e0e0e0'
                                                    }}
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.style.display = 'none';
                                                    }}
                                                />
                                            </Box>
                                        )}
                                    </div>
                                </div>
                            </Paper>

                            {/* Tips */}
                            <Paper elevation={1} sx={{ p: 3, bgcolor: '#f8fafc' }}>
                                <Typography variant="h6" gutterBottom fontWeight={600}>
                                    📝 Writing Tips
                                </Typography>
                                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                                    <li>• Use headings to structure your content</li>
                                    <li>• Add images to break up long text</li>
                                    <li>• Keep paragraphs short and scannable</li>
                                    <li>• Use bullet points for lists</li>
                                    <li>• Preview before publishing</li>
                                </ul>
                            </Paper>
                        </div>
                    </Grid>
                </Grid>
            </div>
        </div>
    );
};

export default BlogCreatePage;