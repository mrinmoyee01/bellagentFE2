import React, { useState, useMemo } from 'react';
import {
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Dialog,
} from '@mui/material';
import { X, Eye, Filter } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { useGetAuditLogsQuery, type AuditLogEntry, type AuditLogFilters } from '@/store/api/auditLogApi';
import { usePaginatedUsers } from '@/hooks/usePaginatedUsers';
import SearchInput from '@/components/ui/SearchInput';
import MultiSelector from '@/components/ui/MultiSelector';
import SingleSelector from '@/components/ui/SingleSelector';
import Pagination from '@/components/ui/Pagination';

const AuditLogPage: React.FC = () => {
  const { getResourcePermissions } = usePermissions();
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState<boolean>(false);

  // Filter states
  const [filters, setFilters] = useState<AuditLogFilters>({
    search: '',
    module: [],
    userId: undefined,
    page: 1,
    limit: 10,
  });

  // Get audit logs permissions
  const auditLogsPermissions = getResourcePermissions('audit-logs');

  // Fetch data
  const { data: auditLogsData, isLoading: isLoadingLogs, error: logsError } = useGetAuditLogsQuery(filters);
  const { 
    userOptions, 
    loadMore: loadMoreUsers, 
    hasMore: hasMoreUsers, 
    loading: loadingUsers 
  } = usePaginatedUsers();

  // Check if user has view permissions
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

  // Prepare module options
  const moduleOptions = useMemo(() => {
    const modules = ['Authentication', 'User Management', 'Role Management', 'AI Agent', 'Template', 'Integration', 'Help Center'];
    return modules.map(module => ({ value: module, label: module }));
  }, []);


  const handleViewDetails = (log: AuditLogEntry): void => {
    setSelectedLog(log);
    setDetailDialogOpen(true);
  };

  const handleCloseDialog = (): void => {
    setDetailDialogOpen(false);
    setSelectedLog(null);
  };

  const handleSearchChange = (search: string) => {
    setFilters(prev => ({ ...prev, search, page: 1 }));
  };

  const handleModuleChange = (module: string[]) => {
    setFilters(prev => ({ ...prev, module, page: 1 }));
  };

  const handleUserIdChange = (userId: string | undefined) => {
    setFilters(prev => ({ ...prev, userId, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleItemsPerPageChange = (limit: number) => {
    setFilters(prev => ({ ...prev, limit, page: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      module: [],
      userId: undefined,
      page: 1,
      limit: 10,
    });
  };

  const auditLogs = auditLogsData?.data?.data || [];
  const pagination = auditLogsData?.data ? {
    total: auditLogsData.data.total,
    page: auditLogsData.data.page,
    limit: auditLogsData.data.limit,
    totalPages: Math.ceil(auditLogsData.data.total / auditLogsData.data.limit),
  } : null;

  const hasActiveFilters = filters.search || filters.module?.length || filters.userId;

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg:leading-[32px] font-semibold pr-4">
          Audit Logs
        </h2>
      </div>

      {/* Filters - using same style as AdminAuditLogsPage */}
      <div className="wh-box mt-4">
        <div className="flex items-center justify-between mb-3">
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

      {/* Table */}
      <div className="wh-box mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Audit Log Entries</h3>
          {pagination && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {pagination.total} total entries
            </div>
          )}
        </div>

        {isLoadingLogs ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
          </div>
        ) : logsError ? (
          <div className="text-center py-12">
            <Typography color="error">Failed to load audit logs</Typography>
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="text-center py-12">
            <Typography color="text.secondary">
              {hasActiveFilters ? 'No audit logs match your filters.' : 'No audit logs found.'}
            </Typography>
          </div>
        ) : (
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
                          <>
                            <Button
                              variant="text"
                              size="small"
                              color="primary"
                            >
                              Export
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 0 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            itemsPerPage={pagination.limit}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            showItemsPerPage
            itemsPerPageOptions={[10, 25, 50, 100]}
          />
        )}
      </div>

      {/* Detail Dialog */}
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

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-gray-900 dark:text-white">
                    {selectedLog.description}
                  </div>
                </div>

                {/* User ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    User ID
                  </label>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded font-mono text-gray-900 dark:text-white">
                    {selectedLog.userId}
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

                {/* Timestamp */}
                {selectedLog.timestamp && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Timestamp
                    </label>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded font-mono text-gray-900 dark:text-white">
                      {selectedLog.timestamp}
                    </div>
                  </div>
                )}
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
    </>
  );
};

export default AuditLogPage;