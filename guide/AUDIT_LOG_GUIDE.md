# 📋 Bellagent Audit Log System Implementation Guide

> **Complete Reference: Audit Log Management, Filtering System, and Implementation Details**

This document provides the exact implementation details for the complete audit log management system in Bellagent. Use this as your reference when working with audit log features, filtering, pagination, and data visualization.

## 🎯 **Audit Log System Overview:**

**Core Features (8):** Log Display, Advanced Filtering, Search, Pagination, Detail Modal, Permission Control, API Integration, Export Functionality

**Filter Components (3):** Search Input with Debouncer, Multi-Selector for Modules, Single-Selector for Users with Scroll Pagination

**Data Management (5):** RTK Query Integration, Real-time Updates, Cache Management, Error Handling, Loading States

**UI Components (6):** Audit Log Table, Filter Panel, Detail Modal, Pagination Control, Search Components, Loading States

## 📚 Table of Contents

1. [Audit Log System Architecture](#-audit-log-system-architecture)
2. [Core Audit Log Features (8 features)](#-core-audit-log-features-8-features)
3. [Filter Implementation (3 components)](#-filter-implementation-3-components)
4. [Data Management & API Integration (5 systems)](#-data-management--api-integration-5-systems)
5. [UI Components & Modals (6 components)](#-ui-components--modals-6-components)
6. [Permission Integration](#-permission-integration)
7. [File Location Reference](#-file-location-reference)

## 🏗 Audit Log System Architecture

The Bellagent audit log system implements a **comprehensive audit trail architecture** with **3-layer data flow**:

1. **API Layer**: RESTful endpoints, query parameters, pagination support
2. **State Layer**: RTK Query caching, real-time updates, filter management
3. **UI Layer**: Table display, advanced filtering, modal details, permission control

### Core Audit Log Constants
```javascript
// File: src/hooks/usePermissions.ts
export const PERMISSION_SLUGS = {
  AUDIT_LOGS: { 
    VIEW: "view-audit-logs", 
    MANAGE: "manage-audit-logs" 
  }
}
```

### Audit Log Data Structure
```javascript
// File: src/store/api/auditLogApi.ts
export interface AuditLogEntry {
  action: string;          // Action performed (e.g., "USER_LOGIN")
  module: string;          // Module name (e.g., "Authentication")
  description: string;     // Human-readable description
  metadata: {             // Additional context data
    ip?: string;          // IP address
    browser?: string;     // Browser information
    [key: string]: any;   // Flexible metadata
  };
  userId: string;         // User who performed the action
  timestamp?: string;     // When the action occurred
  id?: string;           // Unique log entry ID
}

export interface AuditLogResponse {
  total: number;         // Total log entries
  page: number;         // Current page
  limit: number;        // Items per page
  data: AuditLogEntry[]; // Log entries array
}

export interface AuditLogFilters {
  search?: string;       // Search query with debouncer
  module?: string[];     // Multiple module selection
  userId?: string;       // Single user selection
  page?: number;        // Pagination page
  limit?: number;       // Items per page
}
```

### Core Files
- **`src/pages/dashboard/AuditLogPage.tsx`** - Main audit log interface (340+ lines)
- **`src/store/api/auditLogApi.ts`** - Audit log API endpoints with RTK Query
- **`src/components/ui/SearchInput.tsx`** - Debounced search component
- **`src/components/ui/MultiSelector.tsx`** - Multi-select dropdown with search
- **`src/components/ui/SingleSelector.tsx`** - Single-select dropdown with scroll pagination
- **`src/components/ui/Pagination.tsx`** - Table pagination component
- **`src/hooks/usePaginatedUsers.ts`** - User pagination hook

---

## 📋 Core Audit Log Features (8 features)

### 1. Audit Log Table Display
**PURPOSE**: Display comprehensive audit log entries with sorting and filtering  
**WHERE IMPLEMENTED**:

#### Main Table Component
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 218-289)
<TableContainer>
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>Timestamp</TableCell>
        <TableCell>Action</TableCell>
        <TableCell>Module</TableCell>
        <TableCell>User ID</TableCell>
        <TableCell>Description</TableCell>
        <TableCell>IP Address</TableCell>
        <TableCell>Browser</TableCell>
        <TableCell>Action</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {auditLogs.map((log, index) => (
        <TableRow key={log.id || index}>
          <TableCell className="!align-middle">
            {log.timestamp || new Date().toISOString().split('T')[0]}
          </TableCell>
          <TableCell className="!align-middle">
            <Chip
              label={log.action}
              size="small"
              color="primary"
            />
          </TableCell>
          <TableCell className="!align-middle">
            {log.module}
          </TableCell>
          <TableCell className="!align-middle">
            <span className="font-mono text-sm">
              {log.userId}
            </span>
          </TableCell>
          <TableCell className="!align-middle">
            {log.description}
          </TableCell>
          <TableCell className="!align-middle">
            {log.metadata?.ip || 'N/A'}
          </TableCell>
          <TableCell className="!align-middle">
            {log.metadata?.browser || 'N/A'}
          </TableCell>
          <TableCell className="!align-middle">
            <div className="flex gap-1">
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleViewDetails(log)}
              >
                View
              </Button>
              {auditLogsPermissions.canManage && (
                <Button
                  variant="text"
                  size="small"
                  color="primary"
                >
                  Export
                </Button>
              )}
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
```

**FEATURES DISPLAYED**:
- Timestamp with fallback formatting
- Action displayed as colored Chip
- Module and user information
- IP address and browser data
- Permission-based action buttons

### 2. Advanced Filter Panel
**PURPOSE**: Comprehensive filtering system with multiple filter types  
**WHERE IMPLEMENTED**:

#### Filter Panel Layout
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 134-190)
<div className="wh-box mt-4">
  <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Filters</h3>
    <div className="flex gap-2">
      {hasActiveFilters && (
        <button
          onClick={handleClearFilters}
          className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-[6px] transition cursor-pointer outline-none text-sm"
        >
          Clear Filters
        </button>
      )}
    </div>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {/* Search Filter */}
    <div>
      <SearchInput
        placeholder="Search audit logs..."
        value={filters.search}
        onChange={handleSearchChange}
        debounceMs={300}
        className="w-full"
      />
    </div>

    {/* Module Multi-Selector */}
    <div>
      <MultiSelector
        options={moduleOptions}
        value={filters.module || []}
        onChange={handleModuleChange}
        placeholder="Select modules..."
        searchPlaceholder="Search modules..."
        debounceMs={300}
        className="w-full"
      />
    </div>

    {/* User ID Single Selector */}
    <div>
      <SingleSelector
        options={userOptions}
        value={filters.userId}
        onChange={handleUserIdChange}
        placeholder="Select user..."
        searchPlaceholder="Search users..."
        allowClear
        onLoadMore={loadMoreUsers}
        hasMore={hasMoreUsers}
        loading={loadingUsers}
        className="w-full"
      />
    </div>
  </div>
</div>
```

#### Filter State Management
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 28-36)
const [filters, setFilters] = useState<AuditLogFilters>({
  search: '',
  module: [],
  userId: undefined,
  page: 1,
  limit: 10,
});
```

**FEATURES**:
- Three-column responsive filter layout
- Clear all filters functionality
- Real-time filter application
- Active filter state tracking

### 3. Search with Debouncer
**PURPOSE**: Efficient text search with performance optimization  
**WHERE IMPLEMENTED**:

#### Search Input Component
```javascript
// File: src/components/ui/SearchInput.tsx (lines 14-60)
const SearchInput = ({
  placeholder = "Search...",
  value = "",
  onChange,
  debounceMs = 300,
  className = "",
  disabled = false,
}: SearchInputProps) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      onChange(localValue);
    }, debounceMs);

    return () => {
      clearTimeout(handler);
    };
  }, [localValue, onChange, debounceMs]);

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-4 w-4 text-gray-400" />
      </div>
      <input
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4 text-gray-400" />
        </button>
      )}
    </div>
  );
};
```

#### Search Handler
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 87-89)
const handleSearchChange = (search: string) => {
  setFilters(prev => ({ ...prev, search, page: 1 }));
};
```

**FEATURES**:
- 300ms debounce delay for performance
- Search icon and clear button
- Automatic pagination reset
- Real-time search feedback

### 4. Module Multi-Selector
**PURPOSE**: Select multiple modules for filtering with search  
**WHERE IMPLEMENTED**:

#### Multi-Selector Component
```javascript
// File: src/components/ui/MultiSelector.tsx (lines 33-170)
const MultiSelector = ({
  options,
  value,
  onChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search options...",
  className = "",
  disabled = false,
  debounceMs = 300,
}: MultiSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, debounceMs);
    return () => clearTimeout(handler);
  }, [searchValue, debounceMs]);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const selectedOptions = options.filter(option => value.includes(option.value));

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div className="min-h-[38px] w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 cursor-pointer flex items-center justify-between">
        <div className="flex flex-wrap gap-1 flex-1">
          {selectedOptions.length === 0 ? (
            <span className="text-gray-500 dark:text-gray-400">{placeholder}</span>
          ) : (
            selectedOptions.map((option) => (
              <span
                key={option.value}
                className="inline-flex items-center gap-1 px-2 py-1 bg-brand-100 dark:bg-brand-900 text-brand-800 dark:text-brand-200 text-sm rounded-md"
              >
                {option.label}
                <button onClick={(e) => handleRemoveOption(option.value, e)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
```

#### Module Options Setup
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 64-67)
const moduleOptions = useMemo(() => {
  const modules = ['Authentication', 'User Management', 'Role Management', 'AI Agent', 'Template', 'Integration', 'Help Center'];
  return modules.map(module => ({ value: module, label: module }));
}, []);
```

**FEATURES**:
- Multiple selection with chips display
- Individual chip removal
- Searchable dropdown with debouncer
- Clear all functionality

### 5. User Single-Selector with Scroll Pagination
**PURPOSE**: Select single user with infinite scroll loading  
**WHERE IMPLEMENTED**:

#### Paginated Users Hook
```javascript
// File: src/hooks/usePaginatedUsers.ts
export const usePaginatedUsers = (pageSize = 20) => {
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const [hasMore, setHasMore] = useState(true);
  
  const [triggerGetUsers, { isLoading, isFetching }] = useLazyGetUsersQuery();

  const loadUsers = useCallback(async (page: number, search?: string, reset = false) => {
    try {
      const result = await triggerGetUsers({ 
        page, 
        limit: pageSize, 
        search 
      }).unwrap();
      
      if (reset) {
        setAllUsers(result);
        setCurrentPage(1);
      } else {
        setAllUsers(prev => [...prev, ...result]);
      }
      
      setHasMore(result.length === pageSize);
    } catch (error) {
      console.error('Failed to load users:', error);
      setHasMore(false);
    }
  }, [triggerGetUsers, pageSize]);

  const loadMore = useCallback(() => {
    if (!isFetching && hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadUsers(nextPage, searchValue);
    }
  }, [currentPage, searchValue, isFetching, hasMore, loadUsers]);

  return {
    userOptions: allUsers.map(user => ({
      value: user.id,
      label: user.fullName || user.email || 'Unknown User',
    })),
    loadMore,
    hasMore,
    loading: isLoading || isFetching,
    searchValue,
  };
};
```

#### Single-Selector with Scroll
```javascript
// File: src/components/ui/SingleSelector.tsx (lines 71-76)
const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
  const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
  if (scrollHeight - scrollTop <= clientHeight * 1.5 && hasMore && !loading && onLoadMore) {
    onLoadMore();
  }
};
```

**FEATURES**:
- Infinite scroll user loading
- Search functionality for users
- Loading indicators
- Auto-pagination on scroll

### 6. Detail Modal System
**PURPOSE**: Display comprehensive audit log details  
**WHERE IMPLEMENTED**:

#### Audit Log Detail Modal
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 310-430)
<Dialog
  open={detailDialogOpen}
  onClose={handleCloseDialog}
  maxWidth="md"
  fullWidth
  sx={{
    '& .MuiDialog-paper': {
      borderRadius: '12px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      maxHeight: '90vh',
    }
  }}
>
  <div className="bg-white dark:bg-gray-900 rounded-xl w-full shadow-xl overflow-hidden flex flex-col h-full">
    {/* Header */}
    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h2 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold">
          Audit Log Details
        </h2>
        <Chip
          label={selectedLog?.action}
          size="small"
          variant="outlined"
          color="primary"
        />
      </div>
      <IconButton onClick={handleCloseDialog} size="small">
        <X className="text-gray-500 dark:text-gray-300" />
      </IconButton>
    </div>

    {/* Content */}
    <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1">
      {selectedLog && (
        <>
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Action
              </label>
              <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-gray-900 dark:text-white">
                {selectedLog.action}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Module
              </label>
              <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-gray-900 dark:text-white">
                {selectedLog.module}
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Metadata
            </label>
            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
              <pre className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                {JSON.stringify(selectedLog.metadata, null, 2)}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>

    {/* Footer */}
    <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-end">
      <button
        onClick={handleCloseDialog}
        className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2 rounded"
      >
        Close
      </button>
    </div>
  </div>
</Dialog>
```

**FEATURES**:
- Full-screen modal with responsive design
- Formatted JSON metadata display
- Action and module information
- Clean close functionality

### 7. Pagination System
**PURPOSE**: Navigate through large audit log datasets  
**WHERE IMPLEMENTED**:

#### Pagination Component
```javascript
// File: src/components/ui/Pagination.tsx (lines 15-165)
const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  showItemsPerPage = true,
  itemsPerPageOptions = [10, 25, 50, 100],
}: PaginationProps) => {
  const startItem = Math.min((currentPage - 1) * itemsPerPage + 1, totalItems);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getVisiblePages = () => {
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 sm:px-6">
      <div className="flex items-center">
        <span className="text-sm text-gray-700 dark:text-gray-300">
          Showing {startItem} to {endItem} of {totalItems} results
        </span>
      </div>

      <div className="flex items-center gap-4">
        {showItemsPerPage && onItemsPerPageChange && (
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Items per page:
            </label>
            <select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800"
            >
              {itemsPerPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Page buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Page numbers with ellipsis */}
          {getVisiblePages().map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3 py-1 text-sm rounded ${
                page === currentPage
                  ? 'bg-brand-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
```

**FEATURES**:
- Smart page number display with ellipsis
- Items per page selection
- Result count display
- Previous/next navigation

### 8. Permission-Based Access Control
**PURPOSE**: Restrict access and features based on user permissions  
**WHERE IMPLEMENTED**:

#### Route-Level Protection
```javascript
// File: src/routes/protectedRoutes.tsx (lines 88-98)
{
  path: "audit-logs",
  element: (
    <PermissionMiddleware permissions={[PERMISSION_SLUGS.AUDIT_LOGS.VIEW, PERMISSION_SLUGS.AUDIT_LOGS.MANAGE]}>
      {lazyLoader(
        () => import("@/pages/dashboard/AuditLogPage"),
        (Comp: React.ComponentType<any>) =>
          withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
      )}
    </PermissionMiddleware>
  ),
}
```

#### Component-Level Access Control
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 49-68)
if (!auditLogsPermissions.canView) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          You don&apos;t have permission to view audit logs.
        </p>
      </div>
    </div>
  );
}
```

#### Feature-Level Controls
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 271-281)
{auditLogsPermissions.canManage && (
  <Button
    variant="text"
    size="small"
    color="primary"
  >
    Export
  </Button>
)}
```

**FEATURES**:
- Route-level access control
- Component-level permission checks
- Feature-level visibility control
- User-friendly access denied screens

---

## 🔍 Filter Implementation (3 components)

### 1. Search Input with Debouncer
**PURPOSE**: Efficient text search with performance optimization  
**LOCATION**: `src/components/ui/SearchInput.tsx`

**KEY FEATURES**:
- 300ms debounce delay
- Search icon and clear functionality
- Real-time feedback
- Performance optimized

### 2. Multi-Selector for Modules  
**PURPOSE**: Select multiple audit log modules for filtering
**LOCATION**: `src/components/ui/MultiSelector.tsx`

**KEY FEATURES**:
- Multiple selection with chips
- Searchable dropdown with debouncer
- Individual item removal
- Clear all functionality

### 3. Single-Selector for Users with Scroll Pagination
**PURPOSE**: Select single user with infinite scroll loading
**LOCATION**: `src/components/ui/SingleSelector.tsx` + `src/hooks/usePaginatedUsers.ts`

**KEY FEATURES**:
- Infinite scroll pagination
- User search functionality
- Loading indicators
- Performance optimized loading

---

## 🗄 Data Management & API Integration (5 systems)

### 1. RTK Query Integration
**PURPOSE**: Efficient API state management with caching  
**WHERE IMPLEMENTED**:

#### Audit Log API Slice
```javascript
// File: src/store/api/auditLogApi.ts
export const auditLogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<
      ApiResponse<AuditLogResponse>,
      AuditLogFilters | void
    >({
      query: (filters) => {
        const queryFilters = filters || {};
        const params = new URLSearchParams();
        
        if (queryFilters.search) params.append('search', queryFilters.search);
        if (queryFilters.module?.length) params.append('module', queryFilters.module.join(','));
        if (queryFilters.userId) params.append('userId', queryFilters.userId);
        if (queryFilters.page) params.append('page', queryFilters.page.toString());
        if (queryFilters.limit) params.append('limit', queryFilters.limit.toString());

        const queryString = params.toString();
        return {
          url: `${API_AUDIT_LOG_PATHS.GET_ALL.path}${queryString ? `?${queryString}` : ''}`,
          method: API_AUDIT_LOG_PATHS.GET_ALL.method,
        };
      },
      providesTags: ['AuditLog'],
      keepUnusedDataFor: 300,
      transformResponse: (response: ApiResponse<AuditLogResponse>) => response,
    }),
  }),
});
```

### 2. Real-time Data Updates
**PURPOSE**: Keep audit log data fresh and synchronized  
**WHERE IMPLEMENTED**:

#### Query Integration
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 40-47)
const { data: auditLogsData, isLoading: isLoadingLogs, error: logsError } = useGetAuditLogsQuery(filters);
const { 
  userOptions, 
  loadMore: loadMoreUsers, 
  hasMore: hasMoreUsers, 
  loading: loadingUsers 
} = usePaginatedUsers();
```

### 3. Cache Management
**PURPOSE**: Optimize performance with intelligent caching  

#### API Slice Tags
```javascript
// File: src/store/slices/apiSlice.ts (line 11)
tagTypes: ["Auth", "JobCategory", "JobRole", 'AiTask', 'Industry', 'UserProfile', "User", 'AiAgent', 'ConnectorChannel', "Role", "Permission", 'Template', 'TemplateApp', 'AgentNode', 'IndustryQuestion', 'TemplateQuestion', 'IndustryDefaults', 'FlowNodeRun', 'AiApisViaBackend' , 'Help', 'InboundMessages', 'Conversations', 'AuditLog'],
```

### 4. Error Handling
**PURPOSE**: Robust error state management  

#### Error State Display
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 209-215)
{logsError ? (
  <div className="text-center py-12">
    <Typography color="error">Failed to load audit logs</Typography>
  </div>
) : auditLogs.length === 0 ? (
  <div className="text-center py-12">
    <Typography color="text.secondary">
      {hasActiveFilters ? 'No audit logs match your filters.' : 'No audit logs found.'}
    </Typography>
  </div>
)}
```

### 5. Loading States
**PURPOSE**: Provide user feedback during data operations  

#### Loading Indicators
```javascript
// File: src/pages/dashboard/AuditLogPage.tsx (lines 203-208)
{isLoadingLogs ? (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
  </div>
)}
```

---

## 🎨 UI Components & Modals (6 components)

### 1. Audit Log Table
**PURPOSE**: Display audit log entries in tabular format  
**LOCATION**: `src/pages/dashboard/AuditLogPage.tsx` (lines 218-289)

### 2. Filter Panel  
**PURPOSE**: Advanced filtering interface
**LOCATION**: `src/pages/dashboard/AuditLogPage.tsx` (lines 134-190)

### 3. Detail Modal
**PURPOSE**: Show comprehensive audit log details
**LOCATION**: `src/pages/dashboard/AuditLogPage.tsx` (lines 310-430)

### 4. Pagination Control
**PURPOSE**: Navigate through audit log pages
**LOCATION**: `src/components/ui/Pagination.tsx`

### 5. Search Components
**PURPOSE**: Text search and dropdown filtering
**LOCATION**: `src/components/ui/SearchInput.tsx`, `MultiSelector.tsx`, `SingleSelector.tsx`

### 6. Loading States
**PURPOSE**: Handle loading and error conditions
**LOCATION**: `src/pages/dashboard/AuditLogPage.tsx` (lines 203-215)

---

## 🔐 Permission Integration

### Audit Log Permissions
- **`view-audit-logs`**: Can view audit log information
- **`manage-audit-logs`**: Can export and manage audit logs

### Permission Checks
```javascript
// View access
if (!auditLogsPermissions.canView) {
  return <AccessDeniedScreen />;
}

// Manage actions
{auditLogsPermissions.canManage && (
  <ExportButton />
)}
```

---

## 📁 File Location Reference

### Core Audit Log Files
| File | Purpose | Key Features |
|------|---------|-------------|
| `src/pages/dashboard/AuditLogPage.tsx` | Main audit log interface (340+ lines) | Table display, filters, modals, pagination |
| `src/store/api/auditLogApi.ts` | Audit log API endpoints | RTK Query integration, filtering, caching |
| `src/components/ui/SearchInput.tsx` | Debounced search component | Performance optimization, clear functionality |
| `src/components/ui/MultiSelector.tsx` | Multi-select dropdown | Module filtering, search, chips display |
| `src/components/ui/SingleSelector.tsx` | Single-select dropdown | User selection, scroll pagination |
| `src/components/ui/Pagination.tsx` | Pagination component | Page navigation, items per page |
| `src/hooks/usePaginatedUsers.ts` | User pagination hook | Infinite scroll, search, caching |
| `src/configs/endpoints.ts` | API endpoint configuration | Audit log API paths |

### API Endpoints
| Endpoint | Method | Purpose | Parameters |
|----------|--------|---------|-----------|
| `/audit-logs` | GET | Fetch audit logs | search, module, userId, page, limit |

### UI Component Breakdown
| Component | Lines | Features |
|-----------|-------|----------|
| Audit Log Table | 218-289 | Data display, actions, formatting |
| Filter Panel | 134-190 | Search, multi-select, single-select |
| Detail Modal | 310-430 | Full log details, JSON formatting |
| Pagination | Full component | Page navigation, items per page |
| Search Input | 14-60 | Debounced search, icons |
| Multi-Selector | 33-170 | Multiple selection, search |
| Single-Selector | 23-170 | Single selection, scroll pagination |

### State Management
| State Category | Variables | Purpose |
|----------------|-----------|---------|
| Filter State | `filters` | Search, module, userId, pagination |
| UI State | `selectedLog`, `detailDialogOpen` | Modal visibility, selected data |
| API State | `isLoadingLogs`, `logsError`, `auditLogsData` | Loading states, data |
| User State | `userOptions`, `loadingUsers`, `hasMoreUsers` | User pagination, loading |

**📋 Summary: Complete audit log system with 8 core features, 3 filter components, 5 data management systems, and 6 UI components, all documented with exact file locations and implementation details.**