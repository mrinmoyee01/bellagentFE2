# ❓ Bellagent FAQ Management System Implementation Guide

> **Complete Reference: FAQ Management, Rich Text Editing, Status Control, Preview System, and Implementation Details**

This document provides the exact implementation details for the complete FAQ management system in Bellagent. Use this as your reference when working with FAQ features, rich text editing, status management, category organization, and content creation.

## 🎯 **FAQ System Overview:**

**Core Features (8):** FAQ Form Management, Rich Text Editor Integration, Preview System, Status Control, Category Management, Display Order Control, Permission-Based Access, Validation System

**Form Components (5):** Question Input, Rich Text Answer Editor, Category Input, Display Order Input, Status Toggle

**Data Management (6):** RTK Query Integration, Form Validation, Real-time Updates, Cache Management, Error Handling, Loading States

**UI Components (7):** FAQ Form, Rich Text Editor, Preview Mode, Status Toggle, Sidebar Controls, Navigation Header, Loading States

## 📚 Table of Contents

1. [FAQ System Architecture](#-faq-system-architecture)
2. [Core FAQ Features (8 features)](#-core-faq-features-8-features)
3. [Form Components Implementation (5 components)](#-form-components-implementation-5-components)
4. [Data Management & API Integration (6 systems)](#-data-management--api-integration-6-systems)
5. [UI Components & Modals (7 components)](#-ui-components--modals-7-components)
6. [Permission Integration](#-permission-integration)
7. [File Location Reference](#-file-location-reference)

## 🏗 FAQ System Architecture

The Bellagent FAQ system implements a **comprehensive content creation architecture** with **3-layer data flow**:

1. **API Layer**: RESTful endpoints, query parameters, pagination support, content management
2. **State Layer**: RTK Query caching, real-time updates, form management, validation
3. **UI Layer**: Rich text editor, preview system, form validation, permission control

### Core FAQ Constants

```javascript
// File: src/hooks/usePermissions.ts
export const PERMISSION_SLUGS = {
	ADMIN_FAQ: {
		VIEW: "view-admin-faq",
		MANAGE: "manage-admin-faq",
	},
};
```

### FAQ Data Structure

```javascript
// File: src/store/api/faqApi.ts
export interface FAQ {
  id: string;
  question: string;
  answer: string;             // Rich HTML content
  category: string;
  status: 'published' | 'draft';
  displayOrder: number;       // Order control
  createdAt: string;
  updatedAt: string;
}

export interface FAQFormData {
  question: string;
  answer: string;             // Rich HTML content
  category: string;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface FAQListParams {
  search?: string;            // Search questions/answers
  category?: string;          // Category filter
  status?: 'published' | 'draft'; // Status filter
  sortBy?: string;           // Sort field
  sortOrder?: 'ASC' | 'DESC'; // Sort direction
  page?: number;             // Pagination page
  limit?: number;            // Items per page
}

export interface FAQListResponse {
  success: boolean;
  message: string;
  data: {
    data: FAQ[];
    pagination: {
      total: number;
      page: string;
      limit: string;
      totalPages: number;
    };
  };
}
```

### Core Files

- **`src/pages/dashboard/FAQCreatePage.tsx`** - FAQ creation/editing interface (341+ lines)
- **`src/store/api/faqApi.ts`** - FAQ API endpoints with RTK Query (112 lines)
- **`src/components/ui/RichTextEditor.tsx`** - Rich text editor component
- **`src/components/ui/FAQCardSkeleton.tsx`** - Loading skeleton component
- **`src/pages/dashboard/FAQPage.tsx`** - Main FAQ listing interface (if exists)

---

## ❓ Core FAQ Features (8 features)

### 1. FAQ Form Management with Dual Mode

**PURPOSE**: Handle both creation and editing of FAQs with mode detection  
**WHERE IMPLEMENTED**:

#### Mode Detection and State Setup

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 14-26)
const navigate = useNavigate();
const [searchParams] = useSearchParams();
const editId = searchParams.get('edit');
const isEditMode = Boolean(editId);

const [createFAQ, { isLoading: isCreating, error: createError }] = useCreateFAQMutation();
const [updateFAQ, { isLoading: isUpdating, error: updateError }] = useUpdateFAQMutation();
const { data: faqData, isLoading: isLoadingFAQ, error: fetchError } = useGetFAQByIdQuery(editId!, {
    skip: !editId
});

const error = createError || updateError || fetchError;
const isLoading = isCreating || isUpdating;
```

#### Form Data Management

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 33-56)
const [formData, setFormData] =
	useState <
	FAQFormData >
	{
		question: "",
		answer: "",
		category: "",
		status: "published",
		displayOrder: 1,
	};

// Load FAQ data for editing
useEffect(() => {
	if (isEditMode && faqData?.data) {
		const faq = faqData.data;
		setFormData({
			question: faq.question,
			answer: faq.answer,
			category: faq.category,
			status: faq.status,
			displayOrder: faq.displayOrder,
		});
	}
}, [faqData, isEditMode]);
```

**FEATURES**:

- Dual mode operation (create/edit)
- URL parameter-based mode detection
- Data loading for edit mode
- State initialization and updates

### 2. Rich Text Editor Integration

**PURPOSE**: Provide WYSIWYG editing capabilities for FAQ answers  
**WHERE IMPLEMENTED**:

#### Rich Text Editor Implementation

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 242-259)
<div className="wh-box">
	<div className="p-4 border-b border-gray-200 dark:border-gray-700">
		<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
			Answer
		</h3>
		{validationErrors.answer && <p className="text-red-600 text-sm mt-1">{validationErrors.answer}</p>}
	</div>
	<RichTextEditor
		value={formData.answer}
		onChange={(value) => setFormData({ ...formData, answer: value })}
		placeholder="Write your detailed answer here... Use the toolbar above to format your text."
		minHeight={400}
	/>
</div>
```

#### Rich Text Validation

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 74-76)
if (!formData.answer.trim() || formData.answer === "<br>" || formData.answer === "<p><br></p>") {
	errors.answer = "Answer is required";
}
```

**FEATURES**:

- Full WYSIWYG editor functionality
- HTML content validation
- Empty content detection
- Minimum height configuration

### 3. Preview System with Live Content

**PURPOSE**: Real-time preview of FAQ content before publishing  
**WHERE IMPLEMENTED**:

#### Preview Mode Toggle

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 107-164)
if (showPreview) {
	return (
		<div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
			<div className="sticky top-0 bg-[var(--background)] dark:bg-[var(--background-dark)] border-b border-[var(--gray-200)] dark:border-gray-700 z-10 shadow-sm">
				<div className="max-w-4xl mx-auto px-6 py-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-4">
							<button
								onClick={() => setShowPreview(false)}
								className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-[6px] transition cursor-pointer outline-none text-sm"
							>
								<ArrowLeft className="w-4 h-4 mr-2" />
								Back to Edit
							</button>
							<h2 className="text-lg font-semibold text-gray-900 dark:text-white">
								{isEditMode ? "Edit Preview" : "Preview"}
							</h2>
						</div>
					</div>
				</div>
			</div>

			<div className="max-w-4xl mx-auto px-6 py-8">
				<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
					<div className="p-8">
						<div className="flex items-center gap-2 mb-4">
							<span
								className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
									formData.status === "published"
										? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
										: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
								}`}
							>
								{formData.status}
							</span>
							{formData.category && (
								<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
									{formData.category}
								</span>
							)}
							<span className="text-xs text-gray-500 dark:text-gray-400">
								Order: {formData.displayOrder}
							</span>
						</div>
						<h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
							{formData.question || "FAQ Question"}
						</h1>
						<div
							className="prose prose-gray dark:prose-invert max-w-none"
							style={{ lineHeight: 1.7, fontSize: "16px" }}
							dangerouslySetInnerHTML={{
								__html: formData.answer || "<p>Your FAQ answer will appear here...</p>",
							}}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}
```

**FEATURES**:

- Full-screen preview mode
- Status and category badges
- Formatted HTML content display
- Back to edit functionality

### 4. Status Control System

**PURPOSE**: Manage FAQ publication status (published/draft)  
**WHERE IMPLEMENTED**:

#### Status Toggle Component

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 310-330)
<div>
	<label className="flex items-center gap-3">
		<span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</span>
		<div className="relative inline-block w-12 h-6">
			<input
				type="checkbox"
				checked={formData.status === "published"}
				onChange={(e) => setFormData({ ...formData, status: e.target.checked ? "published" : "draft" })}
				className="sr-only peer"
			/>
			<div
				className={`w-12 h-6 rounded-full peer transition-colors cursor-pointer ${formData.status === "published" ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"}`}
			></div>
			<div
				className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${formData.status === "published" ? "translate-x-6" : "translate-x-0"}`}
			></div>
		</div>
		<span
			className={`text-sm ${formData.status === "published" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"}`}
		>
			{formData.status === "published" ? "Published" : "Draft"}
		</span>
	</label>
	<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
		{formData.status === "published" ? "FAQ is visible to users" : "FAQ is saved as draft and hidden from users"}
	</p>
</div>
```

**FEATURES**:

- Custom toggle switch design
- Visual status indicators
- Color-coded status display
- Helpful status descriptions

### 5. Category Management System

**PURPOSE**: Organize FAQs into categories for better structure  
**WHERE IMPLEMENTED**:

#### Category Input Component

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 272-287)
<div>
	<label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
		Category
	</label>
	<input
		id="category"
		type="text"
		placeholder="Enter category (e.g., General, Technical, Billing...)"
		value={formData.category}
		onChange={(e) => setFormData({ ...formData, category: e.target.value })}
		className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.category ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
	/>
	{validationErrors.category && <p className="text-red-500 text-sm mt-1">{validationErrors.category}</p>}
</div>
```

**FEATURES**:

- Free-form category input
- Validation error display
- Placeholder text guidance
- Required field validation

### 6. Display Order Control

**PURPOSE**: Control the ordering of FAQs in lists  
**WHERE IMPLEMENTED**:

#### Display Order Input

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 289-307)
<div>
	<label htmlFor="displayOrder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
		Display Order
	</label>
	<input
		id="displayOrder"
		type="number"
		min="1"
		value={formData.displayOrder}
		onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })}
		className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.displayOrder ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
	/>
	{validationErrors.displayOrder && <p className="text-red-500 text-sm mt-1">{validationErrors.displayOrder}</p>}
	<p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Lower numbers appear first in the FAQ list</p>
</div>
```

**FEATURES**:

- Numeric input with validation
- Minimum value enforcement
- Helpful ordering explanation
- Error validation for positive numbers

### 7. Permission-Based Access Control

**PURPOSE**: Restrict access based on user permissions with automatic redirection  
**WHERE IMPLEMENTED**:

#### Permission Validation with Redirect

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 58-65)
useEffect(() => {
	if (isEditMode && !faqPermissions.canEdit) {
		navigate("/dashboard/faq");
	} else if (!isEditMode && !faqPermissions.canCreate) {
		navigate("/dashboard/faq");
	}
}, [faqPermissions.canCreate, faqPermissions.canEdit, navigate, isEditMode]);

// Permission Check Setup (lines 29-31)
const { getResourcePermissions } = usePermissions();
const faqPermissions = getResourcePermissions("admin-faq");
```

**FEATURES**:

- Automatic permission validation
- Redirect for unauthorized access
- Mode-specific permission checks
- Seamless user experience

### 8. Comprehensive Validation System

**PURPOSE**: Validate all form fields before submission  
**WHERE IMPLEMENTED**:

#### Form Validation Function

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 67-88)
const validateForm = () => {
  const errors: Record<string, string> = {};

  if (!formData.question.trim()) {
    errors.question = "Question is required";
  }

  if (!formData.answer.trim() || formData.answer === '<br>' || formData.answer === '<p><br></p>') {
    errors.answer = "Answer is required";
  }

  if (!formData.category.trim()) {
    errors.category = "Category is required";
  }

  if (formData.displayOrder <= 0) {
    errors.displayOrder = "Display order must be greater than 0";
  }

  setValidationErrors(errors);
  return Object.keys(errors).length === 0;
};
```

#### Form Submission with Validation

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 90-105)
const handleSubmit = async () => {
	if (!validateForm()) {
		return;
	}

	try {
		if (isEditMode && editId) {
			await updateFAQ({ id: editId, data: formData }).unwrap();
		} else {
			await createFAQ(formData).unwrap();
		}
		navigate("/dashboard/faq");
	} catch (error) {
		console.error(`Error ${isEditMode ? "updating" : "creating"} FAQ:`, error);
	}
};
```

**FEATURES**:

- Comprehensive field validation
- Rich text content validation
- Numeric validation for display order
- Error state management

---

## 📝 Form Components Implementation (5 components)

### 1. Question Input Field

**PURPOSE**: Capture the main FAQ question  
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 222-239)

**KEY FEATURES**:

- Required field validation
- Error state display
- Placeholder guidance
- Responsive styling

### 2. Rich Text Answer Editor

**PURPOSE**: WYSIWYG editor for detailed FAQ answers
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 242-259)

**KEY FEATURES**:

- Full rich text editing capabilities
- Minimum height configuration
- HTML content validation
- Empty content detection

### 3. Category Input Field

**PURPOSE**: Organize FAQs by category
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 272-287)

**KEY FEATURES**:

- Free-form text input
- Required field validation
- Example placeholder text
- Error display

### 4. Display Order Input

**PURPOSE**: Control FAQ ordering in lists
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 289-307)

**KEY FEATURES**:

- Numeric input validation
- Minimum value enforcement
- Helpful ordering guidance
- Error state handling

### 5. Status Toggle Switch

**PURPOSE**: Control FAQ publication status
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 310-330)

**KEY FEATURES**:

- Custom toggle switch design
- Visual status indicators
- Published/draft states
- Descriptive help text

---

## 🗄 Data Management & API Integration (6 systems)

### 1. RTK Query Integration

**PURPOSE**: Efficient API state management with caching  
**WHERE IMPLEMENTED**:

#### FAQ API Slice

```javascript
// File: src/store/api/faqApi.ts
export const faqApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all FAQs with filters
    getFAQs: builder.query<FAQListResponse, FAQListParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, value.toString());
          }
        });
        return `/template-engine/faqs?${searchParams.toString()}`;
      },
      providesTags: ['FAQ'],
    }),

    // Get single FAQ by ID
    getFAQById: builder.query<FAQResponse, string>({
      query: (id) => `/template-engine/faqs/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'FAQ', id }],
    }),

    // Create new FAQ
    createFAQ: builder.mutation<FAQResponse, FAQFormData>({
      query: (faqData) => ({
        url: '/template-engine/faqs',
        method: 'POST',
        body: faqData,
      }),
      invalidatesTags: ['FAQ'],
    }),

    // Update existing FAQ
    updateFAQ: builder.mutation<FAQResponse, { id: string; data: FAQFormData }>({
      query: ({ id, data }) => ({
        url: `/template-engine/faqs/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'FAQ', id }, 'FAQ'],
    }),

    // Delete FAQ
    deleteFAQ: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/template-engine/faqs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'FAQ', id }, 'FAQ'],
    }),
  }),
});
```

### 2. Form Validation Engine

**PURPOSE**: Comprehensive client-side validation

#### Validation Rules

- **Question**: Required, non-empty string
- **Answer**: Required, non-empty HTML content (excluding empty tags)
- **Category**: Required, non-empty string
- **Display Order**: Required, positive integer greater than 0

### 3. Real-time Data Updates

**PURPOSE**: Keep FAQ data fresh and synchronized

#### Query Integration with Skip Logic

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 22-24)
const { data: faqData, isLoading: isLoadingFAQ, error: fetchError } = useGetFAQByIdQuery(editId!, {
  skip: !editId
});
```

### 4. Cache Management

**PURPOSE**: Optimize performance with intelligent caching

#### API Slice Tags

```javascript
// FAQ operations invalidate cache appropriately
invalidatesTags: ["FAQ"]; // For create operations
invalidatesTags: (_result, _error, { id }) => [{ type: "FAQ", id }, "FAQ"]; // For update operations
```

### 5. Error Handling

**PURPOSE**: Robust error state management

#### Error State Display

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 202-206)
{
	error && (
		<div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
			Error {isEditMode ? "updating" : "creating"} FAQ. Please try again.
		</div>
	);
}
```

### 6. Loading States

**PURPOSE**: Provide user feedback during data operations

#### Loading Indicators

```javascript
// File: src/pages/dashboard/FAQCreatePage.tsx (lines 208-216)
{
	isLoadingFAQ && (
		<div className="flex items-center justify-center py-8">
			<div className="w-10 h-10 border-4 border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
			<span className="ml-3 text-gray-600 dark:text-gray-300">Loading FAQ data...</span>
		</div>
	);
}
```

---

## 🎨 UI Components & Modals (7 components)

### 1. FAQ Creation/Edit Form

**PURPOSE**: Main form interface for FAQ management  
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 217-336)

### 2. Rich Text Editor Component

**PURPOSE**: WYSIWYG editor for FAQ answers
**LOCATION**: `src/components/ui/RichTextEditor.tsx`

### 3. Preview Mode Interface

**PURPOSE**: Full-screen preview of FAQ content
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 107-164)

### 4. Status Toggle Component

**PURPOSE**: Visual status control switch
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 310-330)

### 5. Sidebar Controls Panel

**PURPOSE**: FAQ metadata and settings
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 264-334)

### 6. Navigation Header

**PURPOSE**: Page title and action buttons
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 167-199)

### 7. Loading States Interface

**PURPOSE**: Handle loading and error conditions
**LOCATION**: `src/pages/dashboard/FAQCreatePage.tsx` (lines 208-216)

---

## 🔐 Permission Integration

### FAQ Management Permissions

- **`view-admin-faq`**: Can view FAQ management interface
- **`manage-admin-faq`**: Can create, edit, delete, and manage FAQs

### Permission Checks

```javascript
// Access control with automatic redirect
useEffect(() => {
	if (isEditMode && !faqPermissions.canEdit) {
		navigate("/dashboard/faq");
	} else if (!isEditMode && !faqPermissions.canCreate) {
		navigate("/dashboard/faq");
	}
}, [faqPermissions.canCreate, faqPermissions.canEdit, navigate, isEditMode]);

// Resource permissions
const faqPermissions = getResourcePermissions("admin-faq");
```

---

## 📁 File Location Reference

### Core FAQ Files

| File                                    | Purpose                                     | Key Features                                    |
| --------------------------------------- | ------------------------------------------- | ----------------------------------------------- |
| `src/pages/dashboard/FAQCreatePage.tsx` | FAQ creation/editing interface (341+ lines) | Form management, rich text editor, preview mode |
| `src/store/api/faqApi.ts`               | FAQ API endpoints (112 lines)               | RTK Query integration, CRUD operations          |
| `src/components/ui/RichTextEditor.tsx`  | Rich text editor component                  | WYSIWYG editing, HTML content                   |
| `src/components/ui/FAQCardSkeleton.tsx` | Loading skeleton component                  | Loading state visualization                     |
| `src/pages/dashboard/FAQPage.tsx`       | Main FAQ listing interface                  | FAQ list display (if exists)                    |

### API Endpoints

| Endpoint                    | Method | Purpose        | Parameters                                               |
| --------------------------- | ------ | -------------- | -------------------------------------------------------- |
| `/template-engine/faqs`     | GET    | Fetch FAQs     | search, category, status, sortBy, sortOrder, page, limit |
| `/template-engine/faqs/:id` | GET    | Get single FAQ | id                                                       |
| `/template-engine/faqs`     | POST   | Create FAQ     | FAQFormData                                              |
| `/template-engine/faqs/:id` | PATCH  | Update FAQ     | id, FAQFormData                                          |
| `/template-engine/faqs/:id` | DELETE | Delete FAQ     | id                                                       |

### UI Component Breakdown

| Component         | Lines    | Features                                            |
| ----------------- | -------- | --------------------------------------------------- |
| FAQ Form Main     | 217-336  | Question input, rich editor, sidebar controls       |
| Preview Mode      | 107-164  | Full-screen preview, status badges, content display |
| Status Toggle     | 310-330  | Custom switch, visual indicators                    |
| Category Input    | 272-287  | Validation, error handling                          |
| Display Order     | 289-307  | Numeric validation, guidance text                   |
| Navigation Header | 167-199  | Title, preview/submit buttons                       |
| Rich Text Editor  | External | WYSIWYG functionality, content management           |

### State Management

| State Category | Variables                         | Purpose                                               |
| -------------- | --------------------------------- | ----------------------------------------------------- |
| Form State     | `formData`                        | FAQ question, answer, category, status, display order |
| UI State       | `showPreview`, `validationErrors` | Preview mode, form validation                         |
| API State      | `isLoading`, `error`, `faqData`   | Loading states, error handling                        |
| Mode State     | `isEditMode`, `editId`            | Create/edit mode detection                            |

**❓ Summary: Complete FAQ management system with 8 core features, 5 form components, 6 data management systems, and 7 UI components, all documented with exact file locations and implementation details.**
