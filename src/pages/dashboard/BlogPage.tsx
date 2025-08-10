import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MoreVertical, Plus, Eye, Edit3, Trash2, ToggleLeft, ToggleRight, Image as ImageIcon } from "lucide-react";
import { 
    Menu, 
    MenuItem, 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Switch,
    Chip,
    Card,
    CardContent,
    CardMedia,
    Typography,
    Box,
    Button,
    TextField,
    Select,
    MenuItem as MuiMenuItem,
    FormControl,
    InputLabel,
    Grid,
    Alert,
    CircularProgress
} from "@mui/material";
import { 
    useGetBlogsQuery,
    useUpdateBlogMutation,
    useDeleteBlogMutation,
    type Blog,
    type BlogFormData
} from "@/store/api/blogApi";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";

const BlogPage = () => {
    const navigate = useNavigate();
    const [showBlogs, setShowBlogs] = useState(true);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
    const [editBlogOpen, setEditBlogOpen] = useState(false);
    const [viewBlogOpen, setViewBlogOpen] = useState(false);
    const [deleteBlogOpen, setDeleteBlogOpen] = useState(false);
    const [formData, setFormData] = useState<BlogFormData>({
        title: "",
        description: "",
        images: ["", ""],
        authorName: "",
        category: ""
    });

    // Permissions
    const { getResourcePermissions } = usePermissions();
    const blogPermissions = getResourcePermissions('admin-blog');

    // API hooks
    const { data: blogsResponse, isLoading, error, refetch } = useGetBlogsQuery({ page: 1, limit: 50 });
    const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
    const [deleteBlog, { isLoading: isDeleting }] = useDeleteBlogMutation();

    const blogs = blogsResponse?.data?.data || [];

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>, blog: Blog) => {
        setAnchorEl(event.currentTarget);
        setSelectedBlog(blog);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedBlog(null);
    };

    const handleView = () => {
        setViewBlogOpen(true);
        handleMenuClose();
    };

    const handleEdit = () => {
        if (selectedBlog) {
            setFormData({
                title: selectedBlog.title,
                description: selectedBlog.description,
                images: selectedBlog.images.concat(["", ""]).slice(0, 2),
                authorName: selectedBlog.authorName,
                category: selectedBlog.category
            });
            setEditBlogOpen(true);
        }
        handleMenuClose();
    };

    const handleDelete = () => {
        setDeleteBlogOpen(true);
        handleMenuClose();
    };

    const handleAddBlog = () => {
        navigate('/dashboard/blog/create');
    };

    const handleFormSubmit = async () => {
        const blogData = {
            ...formData,
            images: formData.images.filter(img => img.trim() !== "")
        };

        try {
            await updateBlog({ id: selectedBlog!.id, data: blogData }).unwrap();
            setEditBlogOpen(false);
            setFormData({
                title: "",
                description: "",
                images: ["", ""],
                authorName: "",
                category: ""
            });
        } catch (error) {
            console.error('Error updating blog:', error);
        }
    };

    const confirmDelete = async () => {
        if (selectedBlog) {
            try {
                await deleteBlog(selectedBlog.id).unwrap();
                setDeleteBlogOpen(false);
                setSelectedBlog(null);
            } catch (error) {
                console.error('Error deleting blog:', error);
            }
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getBannerImage = (images: string[]) => images[0] || "";
    const getThumbnailImage = (images: string[]) => images[1] || images[0] || "";

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Blog Management</h1>
                    <div className="flex items-center gap-2">
                        <ToggleLeft 
                            className={`w-6 h-6 cursor-pointer transition-colors ${showBlogs ? 'text-gray-400' : 'text-blue-500'}`}
                            onClick={() => setShowBlogs(!showBlogs)}
                        />
                        <Switch 
                            checked={showBlogs}
                            onChange={(e) => setShowBlogs(e.target.checked)}
                            size="small"
                        />
                        <ToggleRight 
                            className={`w-6 h-6 cursor-pointer transition-colors ${showBlogs ? 'text-blue-500' : 'text-gray-400'}`}
                            onClick={() => setShowBlogs(!showBlogs)}
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                            {showBlogs ? 'Showing' : 'Hidden'}
                        </span>
                    </div>
                </div>
                {blogPermissions.canCreate && (
                    <Button
                        variant="contained"
                        startIcon={<Plus className="w-4 h-4" />}
                        onClick={handleAddBlog}
                        sx={{ 
                            bgcolor: '#3B82F6',
                            '&:hover': { bgcolor: '#2563EB' },
                            textTransform: 'none',
                            fontWeight: 600
                        }}
                    >
                        Add Blog
                    </Button>
                )}
            </div>

            {/* Error Display */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    Error loading blogs. Please try again.
                </Alert>
            )}

            {/* Blog Grid */}
            {showBlogs && (
                <Grid container spacing={3}>
                    {isLoading ? (
                        Array.from(new Array(6)).map((_, index) => (
                            <Grid item xs={12} sm={6} lg={4} key={index}>
                                <Card sx={{ height: 350 }}>
                                    <Box sx={{ height: 200, bgcolor: 'grey.200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ImageIcon className="w-12 h-12 text-gray-400" />
                                    </Box>
                                    <CardContent>
                                        <Box sx={{ height: 20, bgcolor: 'grey.200', mb: 1, borderRadius: 1 }} />
                                        <Box sx={{ height: 16, bgcolor: 'grey.100', mb: 2, borderRadius: 1 }} />
                                        <Box sx={{ height: 14, bgcolor: 'grey.100', borderRadius: 1 }} />
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))
                    ) : (
                        blogs.map((blog) => (
                            <Grid item xs={12} sm={6} lg={4} key={blog.id}>
                                <Card sx={{ height: 350, position: 'relative' }}>
                                    <CardMedia
                                        component="img"
                                        height={200}
                                        image={getBannerImage(blog.images) || "/images/placeholder-blog.jpg"}
                                        alt={blog.title}
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.src = "/images/placeholder-blog.jpg";
                                        }}
                                    />
                                    <CardContent sx={{ height: 150, display: 'flex', flexDirection: 'column' }}>
                                        <div className="flex items-start justify-between mb-2">
                                            <Chip 
                                                label={blog.category}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                            {(blogPermissions.canEdit || blogPermissions.canDelete) && (
                                                <button
                                                    onClick={(e) => handleMenuClick(e, blog)}
                                                    className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                        <Typography variant="h6" component="h3" sx={{ 
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            mb: 1,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden'
                                        }}>
                                            {blog.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            mb: 2,
                                            flex: 1
                                        }}>
                                            {blog.description}
                                        </Typography>
                                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                            <span>{blog.authorName}</span>
                                            <span>{formatDate(blog.createdAt)}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))
                    )}
                </Grid>
            )}

            {/* Action Menu */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{
                    sx: { minWidth: 160 }
                }}
            >
                <MenuItem onClick={handleView}>
                    <Eye className="w-4 h-4 mr-2" />
                    View
                </MenuItem>
                {blogPermissions.canEdit && (
                    <MenuItem onClick={handleEdit}>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit
                    </MenuItem>
                )}
                {blogPermissions.canDelete && (
                    <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </MenuItem>
                )}
            </Menu>

            {/* Edit Blog Dialog */}
            <Dialog 
                open={editBlogOpen}
                onClose={() => setEditBlogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Edit Blog</DialogTitle>
                <DialogContent>
                    <div className="space-y-4 pt-4">
                        <TextField
                            fullWidth
                            label="Title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Description"
                            multiline
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Author Name"
                            value={formData.authorName}
                            onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                            required
                        />
                        <FormControl fullWidth required>
                            <InputLabel>Category</InputLabel>
                            <Select
                                value={formData.category}
                                label="Category"
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            >
                                <MuiMenuItem value="Backend">Backend</MuiMenuItem>
                                <MuiMenuItem value="Frontend">Frontend</MuiMenuItem>
                                <MuiMenuItem value="DevOps">DevOps</MuiMenuItem>
                                <MuiMenuItem value="Mobile">Mobile</MuiMenuItem>
                                <MuiMenuItem value="AI/ML">AI/ML</MuiMenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label="Banner Image URL"
                            value={formData.images[0]}
                            onChange={(e) => setFormData({ 
                                ...formData, 
                                images: [e.target.value, formData.images[1]] 
                            })}
                            helperText="First image will be used as banner"
                        />
                        <TextField
                            fullWidth
                            label="Thumbnail Image URL"
                            value={formData.images[1]}
                            onChange={(e) => setFormData({ 
                                ...formData, 
                                images: [formData.images[0], e.target.value] 
                            })}
                            helperText="Second image will be used as thumbnail"
                        />
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditBlogOpen(false)}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleFormSubmit}
                        variant="contained"
                        disabled={!formData.title || !formData.description || !formData.authorName || !formData.category || isUpdating}
                        startIcon={isUpdating ? <CircularProgress size={16} /> : null}
                    >
                        Update
                    </Button>
                </DialogActions>
            </Dialog>

            {/* View Blog Dialog */}
            <Dialog 
                open={viewBlogOpen}
                onClose={() => setViewBlogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Blog Details</DialogTitle>
                <DialogContent>
                    {selectedBlog && (
                        <div className="space-y-4 pt-4">
                            <div>
                                <img 
                                    src={getBannerImage(selectedBlog.images)}
                                    alt={selectedBlog.title}
                                    className="w-full h-48 object-cover rounded-lg"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = "/images/placeholder-blog.jpg";
                                    }}
                                />
                            </div>
                            <div>
                                <Chip label={selectedBlog.category} color="primary" variant="outlined" />
                            </div>
                            <Typography variant="h5" fontWeight={600}>{selectedBlog.title}</Typography>
                            <Typography variant="body1" color="text.secondary">
                                {selectedBlog.description}
                            </Typography>
                            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                                <span><strong>Author:</strong> {selectedBlog.authorName}</span>
                                <span><strong>Created:</strong> {formatDate(selectedBlog.createdAt)}</span>
                            </div>
                            {selectedBlog.updatedAt !== selectedBlog.createdAt && (
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    <strong>Updated:</strong> {formatDate(selectedBlog.updatedAt)}
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewBlogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog 
                open={deleteBlogOpen}
                onClose={() => setDeleteBlogOpen(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>Delete Blog</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete "{selectedBlog?.title}"? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteBlogOpen(false)}>Cancel</Button>
                    <Button 
                        onClick={confirmDelete} 
                        color="error" 
                        variant="contained"
                        disabled={isDeleting}
                        startIcon={isDeleting ? <CircularProgress size={16} /> : null}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default BlogPage;