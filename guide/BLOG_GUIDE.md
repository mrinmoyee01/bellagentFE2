# 📝 Bellagent Blog Management System Implementation Guide

> **Complete Reference: Blog Management, Filtering System, Status Control, and Implementation Details**

This document provides the exact implementation details for the complete blog management system in Bellagent. Use this as your reference when working with blog features, filtering, pagination, status management, and content creation.

## 🎯 **Blog System Overview:**

**Core Features (8):** Blog Display Grid, Advanced Search & Filtering, Status Toggle, CRUD Operations, Permission Control, API Integration, Rich Content Editor, Image Management

**Filter Components (4):** Search Input with Debouncer, Category Filter, Author Filter, Status Filter

**Data Management (5):** RTK Query Integration, Real-time Updates, Cache Management, Error Handling, Loading States

**UI Components (6):** Blog Grid, Filter Panel, Action Menu, Status Toggle, Creation Form, Preview Mode

## 📚 Table of Contents

1. [Blog System Architecture](#-blog-system-architecture)
2. [Core Blog Features (8 features)](#-core-blog-features-8-features)
3. [Filter Implementation (4 components)](#-filter-implementation-4-components)
4. [Data Management & API Integration (5 systems)](#-data-management--api-integration-5-systems)
5. [UI Components & Modals (6 components)](#-ui-components--modals-6-components)
6. [Permission Integration](#-permission-integration)
7. [File Location Reference](#-file-location-reference)

## 🏗 Blog System Architecture

The Bellagent blog system implements a **comprehensive content management architecture** with **3-layer data flow**:

1. **API Layer**: RESTful endpoints, query parameters, pagination support, image upload
2. **State Layer**: RTK Query caching, real-time updates, filter management, status control
3. **UI Layer**: Grid display, advanced filtering, status toggles, rich content editor, permission control

### Core Blog Constants

```javascript
// File: src/hooks/usePermissions.ts
export const PERMISSION_SLUGS = {
	ADMIN_BLOG: {
		VIEW: "view-admin-blog",
		MANAGE: "manage-admin-blog",
	},
};
```

### Blog Data Structure

```javascript
// File: src/store/api/blogApi.ts
export interface Blog {
  id: string;
  title: string;
  description: string;
  content: string;
  images: string[];           // Array of image URLs
  category: string;
  authorName: string;
  isActive: boolean;          // Status control
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  readTime?: number;
}

export interface BlogFormData {
  title: string;
  description: string;
  content: string;
  images: string[];
  category: string;
  authorName?: string;
  isActive?: boolean;
  tags?: string[];
}

export interface BlogListParams {
  search?: string;            // Search query with debouncer
  category?: string;          // Category filter
  authorName?: string;        // Author filter
  isActive?: boolean;         // Status filter
  page?: number;             // Pagination page
  limit?: number;            // Items per page
  sortBy?: string;           // Sort field
  sortOrder?: 'ASC' | 'DESC'; // Sort direction
}
```

### Core Files

- **`src/pages/dashboard/BlogPage.tsx`** - Main blog management interface (382+ lines)
- **`src/pages/dashboard/BlogCreatePage.tsx`** - Blog creation/editing form
- **`src/pages/dashboard/BlogPreviewPage.tsx`** - Blog preview functionality
- **`src/store/api/blogApi.ts`** - Blog API endpoints with RTK Query
- **`src/components/ui/BlogCardSkeleton.tsx`** - Loading skeleton component
- **`src/components/ui/RichTextEditor.tsx`** - Rich content editor

---

## 📝 Core Blog Features (8 features)

### 1. Blog Grid Display with Status Indicators

**PURPOSE**: Display blogs in responsive card grid with visual status indicators  
**WHERE IMPLEMENTED**:

#### Blog Grid Component

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 232-299)
<div className="flex flex-col sm:flex-row flex-wrap -m-4">
  {blogs.map((blog) => (
    <div className="flex flex-col w-full sm:w-1/2 md:w-1/3 p-4 pb-8" key={blog.id}>
      <div className="flex flex-col">
        <div className="bg-gradient-to-b from-[#7152E0] to-[#83B6D2] aspect-[3/2] w-full relative">
          {getBannerImage(blog.images) && (
            <img
              src={getBannerImage(blog.images) || "/images/placeholder-blog.jpg"}
              alt={blog.title}
              className="object-cover object-center w-full h-full"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/images/placeholder-blog.jpg";
              }}
            />
          )}

          {/* Status Toggle & Actions */}
          <div className="flex items-center gap-2 absolute top-2 right-2 z-10">
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={blog.isActive}
                onChange={() => toggleBlogStatus(blog)}
                disabled={isUpdatingStatus}
                className="sr-only"
              />
              <div className={`relative w-11 h-6 transition duration-200 ease-linear rounded-full ${
                blog.isActive ? 'bg-green-500' : 'bg-gray-400'
              } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                <div className={`absolute left-0 top-0 bg-white border-2 border-gray-300 rounded-full h-6 w-6 transition transform duration-100 ease-linear ${
                  blog.isActive ? 'translate-x-full border-green-500' : 'translate-x-0'
                }`}></div>
              </div>
            </label>

            {(blogPermissions.canEdit || blogPermissions.canDelete) && (
              <button
                onClick={(e) => handleMenuClick(e, blog)}
                className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                <MoreVertical className="w-4 h-4 text-white" />
              </button>
            )}
          </div>

          {/* Blog Info Overlay */}
          <div className="border-t-1 border-white/30 backdrop-blur-xl min-h-20 px-4 sm:px-6 py-4 flex flex-wrap items-start absolute bottom-0 left-0 w-full text-white text-[14px] leading-[18px] bg-black/30">
            <div className="inline-flex flex-col gap-1.5 w-[calc(100%-120px)]">
              <span className="font-semibold truncate">{blog.authorName}</span>
              <div className="flex items-center gap-2">
                <span>{formatDate(blog.createdAt)}</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  blog.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {blog.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="w-[120px] font-semibold truncate text-right">{blog.category}</div>
          </div>
        </div>
        <h3 className="text-gray-900 dark:text-white text-[18px] leading-[28px] font-semibold mt-4">{blog.title}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px] mt-1">{blog.description}</p>
      </div>
    </div>
  ))}
</div>
```

**FEATURES DISPLAYED**:

- Responsive 3-column grid layout
- Image with fallback functionality
- Real-time status toggle switches
- Author and publication date
- Category and status indicators
- Permission-based action menus

### 2. Advanced Search & Filter System

**PURPOSE**: Comprehensive filtering system with multiple filter types  
**WHERE IMPLEMENTED**:

#### Filter Panel Layout

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 145-212)
<div className="mb-6 space-y-4">
	<form onSubmit={handleSearch} className="flex gap-4">
		<div className="flex-1 relative">
			<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
			<input
				type="text"
				placeholder="Search blogs..."
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
			/>
		</div>
		<button
			type="submit"
			className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
		>
			Search
		</button>
	</form>

	<div className="flex gap-4 flex-wrap">
		{/* Category Filter */}
		<div className="relative">
			<Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
			<select
				value={selectedCategory}
				onChange={(e) => {
					setSelectedCategory(e.target.value);
					handleFilterChange();
				}}
				className="pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
			>
				<option value="">All Categories</option>
				{categories.map((category) => (
					<option key={category} value={category}>
						{category}
					</option>
				))}
			</select>
		</div>

		{/* Author Filter */}
		<select
			value={selectedAuthor}
			onChange={(e) => {
				setSelectedAuthor(e.target.value);
				handleFilterChange();
			}}
			className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
		>
			<option value="">All Authors</option>
			{authors.map((author) => (
				<option key={author} value={author}>
					{author}
				</option>
			))}
		</select>

		{/* Status Filter */}
		<select
			value={selectedStatus === undefined ? "" : selectedStatus ? "active" : "inactive"}
			onChange={(e) => {
				const value = e.target.value;
				setSelectedStatus(value === "" ? undefined : value === "active");
				handleFilterChange();
			}}
			className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
		>
			<option value="">All Status</option>
			<option value="active">Active</option>
			<option value="inactive">Inactive</option>
		</select>
	</div>
</div>
```

#### Filter State Management

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 20-27)
const [searchTerm, setSearchTerm] = useState("");
const [selectedCategory, setSelectedCategory] = useState("");
const [selectedAuthor, setSelectedAuthor] = useState("");
const [selectedStatus, setSelectedStatus] = (useState < boolean) | (undefined > undefined);
const [currentPage, setCurrentPage] = useState(1);
```

**FEATURES**:

- Real-time search with form submission
- Dynamic category and author dropdowns
- Status filter (active/inactive/all)
- Automatic pagination reset on filter changes

### 3. Real-Time Status Toggle System

**PURPOSE**: Toggle blog visibility status with visual feedback  
**WHERE IMPLEMENTED**:

#### Status Toggle Implementation

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 96-103)
const toggleBlogStatus = async (blog: Blog) => {
  try {
    await updateBlogStatus(blog.id).unwrap();
    // The status will be updated via the API response and invalidated cache
  } catch (error) {
    console.error('Error updating blog status:', error);
  }
};

// Status Toggle UI Component (lines 250-265)
<label className="inline-flex items-center">
  <input
    type="checkbox"
    checked={blog.isActive}
    onChange={() => toggleBlogStatus(blog)}
    disabled={isUpdatingStatus}
    className="sr-only"
  />
  <div className={`relative w-11 h-6 transition duration-200 ease-linear rounded-full ${
    blog.isActive ? 'bg-green-500' : 'bg-gray-400'
  } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
    <div className={`absolute left-0 top-0 bg-white border-2 border-gray-300 rounded-full h-6 w-6 transition transform duration-100 ease-linear ${
      blog.isActive ? 'translate-x-full border-green-500' : 'translate-x-0'
    }`}></div>
  </div>
</label>
```

**FEATURES**:

- Custom toggle switch design
- Real-time status updates
- Loading state prevention
- Visual feedback with colors

### 4. CRUD Operations with Permission Control

**PURPOSE**: Create, Read, Update, Delete operations with role-based access  
**WHERE IMPLEMENTED**:

#### Action Menu System

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 302-341)
{
	Boolean(anchorEl) && (
		<div className="fixed inset-0 z-50" onClick={handleMenuClose}>
			<div
				className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg min-w-25 -mx-18"
				style={{
					top: (anchorEl?.getBoundingClientRect().bottom || 0) + 4,
					left: anchorEl?.getBoundingClientRect().left || 0,
				}}
				onClick={(e) => e.stopPropagation()}
			>
				<div className="">
					<button
						onClick={handleView}
						className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
					>
						<Eye className="w-4 h-4 mr-2 text-gray-500 dark:text-white" />
						<span className="font-medium">View</span>
					</button>
					{blogPermissions.canEdit && (
						<button
							onClick={handleEdit}
							className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
						>
							<Edit3 className="w-4 h-4 mr-2 text-gray-500 dark:text-white" />
							<span className="font-medium">Edit</span>
						</button>
					)}
					{blogPermissions.canDelete && (
						<button
							onClick={handleDelete}
							className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-red-600 dark:text-red-500 hover:!bg-red-500/10 transition-colors [&:first-child]:rounded-tl-lg first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
						>
							<Trash2 className="w-4 h-4 mr-2" />
							<span className="font-medium">Delete</span>
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
```

#### CRUD Action Handlers

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 62-83)
const handleView = () => {
	if (selectedBlog) {
		navigate(`/dashboard/blog/preview/${selectedBlog.id}`);
	}
	handleMenuClose();
};

const handleEdit = () => {
	if (selectedBlog) {
		navigate(`/dashboard/blog/create?edit=${selectedBlog.id}`);
	}
	handleMenuClose();
};

const handleDelete = () => {
	setDeleteBlogOpen(true);
	handleMenuClose();
};

const handleAddBlog = () => {
	navigate("/dashboard/blog/create");
};
```

**FEATURES**:

- Context menu with permission checks
- View, Edit, Delete operations
- Create new blog functionality
- Permission-based UI rendering

### 5. Delete Confirmation System

**PURPOSE**: Safe blog deletion with confirmation dialog  
**WHERE IMPLEMENTED**:

#### Delete Confirmation Modal

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 344-376)
{
	deleteBlogOpen && (
		<div
			className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
			onClick={() => setDeleteBlogOpen(false)}
		>
			<div
				className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="p-6 border-b border-gray-200 dark:border-gray-700">
					<h3 className="text-xl font-semibold text-gray-900 dark:text-white">Delete Blog</h3>
				</div>
				<div className="p-6">
					<p className="text-gray-600 dark:text-gray-300">
						Are you sure you want to delete "{selectedBlog?.title}"? This action cannot be undone.
					</p>
				</div>
				<div className="flex items-center justify-between gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
					<button
						onClick={() => setDeleteBlogOpen(false)}
						className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
					>
						Cancel
					</button>
					<button
						onClick={confirmDelete}
						disabled={isDeleting}
						className="inline-flex items-center gap-1.5 py-1.5 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
					>
						{isDeleting && (
							<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
						)}
						Delete
					</button>
				</div>
			</div>
		</div>
	);
}
```

**FEATURES**:

- Modal overlay with backdrop
- Blog title confirmation
- Loading state during deletion
- Cancel and confirm actions

### 6. Permission-Based UI Control

**PURPOSE**: Role-based access control for blog management features  
**WHERE IMPLEMENTED**:

#### Permission Checking

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 28-30)
const { getResourcePermissions } = usePermissions();
const blogPermissions = getResourcePermissions("admin-blog");

// Create Button (lines 133-142)
{
	blogPermissions.canCreate && (
		<button
			onClick={handleAddBlog}
			className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
		>
			<Plus className="w-4 h-4 mr-2" />
			Add Blog
		</button>
	);
}
```

**FEATURES**:

- Resource-based permission checking
- Conditional UI rendering
- Action-level access control
- Create, edit, delete permissions

### 7. Loading & Error States Management

**PURPOSE**: Handle loading states and error conditions gracefully  
**WHERE IMPLEMENTED**:

#### Loading Skeleton Grid

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 223-231)
{isLoading ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from(new Array(6)).map((_, index) => (
      <div key={index}>
        <BlogCardSkeleton />
      </div>
    ))}
  </div>
)}
```

#### Error Display

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 216-221)
{
	error && (
		<div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
			Error loading blogs. Please try again.
		</div>
	);
}
```

**FEATURES**:

- Skeleton loading cards
- Error message display
- Graceful degradation
- User-friendly feedback

### 8. Image Management with Fallbacks

**PURPOSE**: Handle blog images with proper fallback mechanisms  
**WHERE IMPLEMENTED**:

#### Image Handling

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 236-247)
{getBannerImage(blog.images) && (
  <img
    src={getBannerImage(blog.images) || "/images/placeholder-blog.jpg"}
    alt={blog.title}
    className="object-cover object-center w-full h-full"
    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      const target = e.target as HTMLImageElement;
      target.src = "/images/placeholder-blog.jpg";
    }}
  />
)}

// Helper Function (line 126)
const getBannerImage = (images: string[]) => images[0] || "";
```

**FEATURES**:

- First image as banner
- Automatic fallback on error
- Placeholder image support
- Proper error handling

---

## 🔍 Filter Implementation (4 components)

### 1. Search Input with Form Submission

**PURPOSE**: Text search with manual trigger and pagination reset  
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 145-164)

**KEY FEATURES**:

- Form-based search submission
- Search icon and button
- Pagination reset on search
- Real-time input updates

### 2. Dynamic Category Filter

**PURPOSE**: Filter blogs by automatically detected categories
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 167-182)

**KEY FEATURES**:

- Dynamic category detection from blog data
- Dropdown selection with filter icon
- Auto-refresh on selection change
- "All Categories" option

### 3. Author Filter with Auto-Detection

**PURPOSE**: Filter blogs by author names
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 184-196)

**KEY FEATURES**:

- Dynamic author list from blog data
- Dropdown selection interface
- Auto-refresh on change
- "All Authors" option

### 4. Status Filter (Active/Inactive)

**PURPOSE**: Filter blogs by publication status
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 198-211)

**KEY FEATURES**:

- Three-state filter (all/active/inactive)
- Boolean status mapping
- Auto-refresh on selection
- Clear status indication

---

## 🗄 Data Management & API Integration (5 systems)

### 1. RTK Query Integration

**PURPOSE**: Efficient API state management with caching  
**WHERE IMPLEMENTED**:

#### Blog API Slice

```javascript
// File: src/store/api/blogApi.ts
export const blogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get blogs with filters
    getBlogs: builder.query<BlogListResponse, BlogListParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, value.toString());
          }
        });
        return `/blogs?${searchParams.toString()}`;
      },
      providesTags: ['Blog'],
    }),

    // Update blog status
    updateBlogStatus: builder.mutation<BlogResponse, string>({
      query: (id) => ({
        url: `/blogs/${id}/status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Blog'],
    }),

    // Delete blog
    deleteBlog: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/blogs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Blog'],
    }),
  }),
});
```

### 2. Real-time Data Updates

**PURPOSE**: Keep blog data fresh and synchronized  
**WHERE IMPLEMENTED**:

#### Query Integration

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 33-42)
const {
	data: blogsResponse,
	isLoading,
	error,
	refetch,
} = useGetBlogsQuery({
	search: searchTerm || undefined,
	category: selectedCategory || undefined,
	authorName: selectedAuthor || undefined,
	isActive: selectedStatus,
	page: currentPage,
	limit: pageLimit,
	sortBy: "createdAt",
	sortOrder: "DESC",
});
```

### 3. Cache Management

**PURPOSE**: Optimize performance with intelligent caching

#### API Slice Tags

```javascript
// File: src/store/slices/apiSlice.ts (line 11)
tagTypes: ["Auth", "JobCategory", "JobRole", 'AiTask', 'Industry', 'UserProfile', "User", 'AiAgent', 'ConnectorChannel', "Role", "Permission", 'Template', 'TemplateApp', 'AgentNode', 'IndustryQuestion', 'TemplateQuestion', 'IndustryDefaults', 'FlowNodeRun', 'AiApisViaBackend' , 'Help', 'InboundMessages', 'Conversations', 'AuditLog', 'Blog'],
```

### 4. Error Handling

**PURPOSE**: Robust error state management

#### Error State Display

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 216-221)
{
	error && (
		<div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
			Error loading blogs. Please try again.
		</div>
	);
}
```

### 5. Loading States

**PURPOSE**: Provide user feedback during data operations

#### Loading Indicators

```javascript
// File: src/pages/dashboard/BlogPage.tsx (lines 223-231)
{isLoading ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from(new Array(6)).map((_, index) => (
      <div key={index}>
        <BlogCardSkeleton />
      </div>
    ))}
  </div>
)}
```

---

## 🎨 UI Components & Modals (6 components)

### 1. Blog Grid Layout

**PURPOSE**: Display blogs in responsive card format  
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 232-299)

### 2. Filter Panel

**PURPOSE**: Advanced filtering interface
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 145-212)

### 3. Action Menu System

**PURPOSE**: Context menu for blog actions
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 302-341)

### 4. Status Toggle Switches

**PURPOSE**: Visual status control interface
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 250-265)

### 5. Delete Confirmation Modal

**PURPOSE**: Safe deletion with confirmation
**LOCATION**: `src/pages/dashboard/BlogPage.tsx` (lines 344-376)

### 6. Loading Skeleton Cards

**PURPOSE**: Loading state visualization
**LOCATION**: `src/components/ui/BlogCardSkeleton.tsx`

---

## 🔐 Permission Integration

### Blog Management Permissions

- **`view-admin-blog`**: Can view blog management interface
- **`manage-admin-blog`**: Can create, edit, delete, and manage blogs

### Permission Checks

```javascript
// View access
const { getResourcePermissions } = usePermissions();
const blogPermissions = getResourcePermissions("admin-blog");

// Create blog
{
	blogPermissions.canCreate && <CreateBlogButton />;
}

// Edit/Delete actions
{
	blogPermissions.canEdit && <EditButton />;
}
{
	blogPermissions.canDelete && <DeleteButton />;
}
```

---

## 📁 File Location Reference

### Core Blog Files

| File                                      | Purpose                                     | Key Features                                    |
| ----------------------------------------- | ------------------------------------------- | ----------------------------------------------- |
| `src/pages/dashboard/BlogPage.tsx`        | Main blog management interface (382+ lines) | Grid display, filters, actions, status toggles  |
| `src/pages/dashboard/BlogCreatePage.tsx`  | Blog creation and editing form              | Rich text editor, image upload, form validation |
| `src/pages/dashboard/BlogPreviewPage.tsx` | Blog preview functionality                  | Content display, preview mode                   |
| `src/store/api/blogApi.ts`                | Blog API endpoints                          | RTK Query integration, CRUD operations          |
| `src/components/ui/BlogCardSkeleton.tsx`  | Loading skeleton component                  | Loading state visualization                     |
| `src/components/ui/RichTextEditor.tsx`    | Rich content editor                         | WYSIWYG editor for blog content                 |

### API Endpoints

| Endpoint            | Method | Purpose            | Parameters                                                             |
| ------------------- | ------ | ------------------ | ---------------------------------------------------------------------- |
| `/blogs`            | GET    | Fetch blogs        | search, category, authorName, isActive, page, limit, sortBy, sortOrder |
| `/blogs/:id/status` | PATCH  | Toggle blog status | id                                                                     |
| `/blogs/:id`        | DELETE | Delete blog        | id                                                                     |
| `/blogs`            | POST   | Create blog        | BlogFormData                                                           |
| `/blogs/:id`        | PUT    | Update blog        | id, BlogFormData                                                       |

### UI Component Breakdown

| Component      | Lines   | Features                                 |
| -------------- | ------- | ---------------------------------------- |
| Blog Grid      | 232-299 | Card display, images, status, actions    |
| Filter Panel   | 145-212 | Search, category, author, status filters |
| Action Menu    | 302-341 | View, edit, delete actions               |
| Delete Modal   | 344-376 | Confirmation dialog, loading states      |
| Status Toggle  | 250-265 | Visual toggle switches                   |
| Header Actions | 130-143 | Create blog button                       |

### State Management

| State Category   | Variables                                                            | Purpose                         |
| ---------------- | -------------------------------------------------------------------- | ------------------------------- |
| Filter State     | `searchTerm`, `selectedCategory`, `selectedAuthor`, `selectedStatus` | Search and filtering            |
| UI State         | `selectedBlog`, `deleteBlogOpen`, `anchorEl`                         | Modal visibility, selected data |
| API State        | `isLoading`, `error`, `blogsResponse`                                | Loading states, data            |
| Pagination State | `currentPage`, `pageLimit`                                           | Pagination control              |

**📝 Summary: Complete blog management system with 8 core features, 4 filter components, 5 data management systems, and 6 UI components, all documented with exact file locations and implementation details.**
