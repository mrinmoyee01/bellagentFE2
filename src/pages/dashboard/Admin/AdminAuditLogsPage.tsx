import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  Chip,
  IconButton,
} from '@mui/material';
import { X } from 'lucide-react';

import { usePermissions } from '@/hooks/usePermissions';

// TypeScript interfaces
interface StandardLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG';
  fullName: string;
  role: string;
  service: string;
  module: string;
  message: string;
  details: {
    requestId?: string;
    userId?: string;
    ip?: string;
    userAgent?: string;
    duration?: number;
    statusCode?: number;
    stackTrace?: string;
    metadata?: Record<string, any>;
  };
}

const AdminAuditLogsPage: React.FC = () => {
  const { getResourcePermissions } = usePermissions();
  const [selectedLog, setSelectedLog] = useState<StandardLog | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState<boolean>(false);

  // Get audit logs permissions
  const auditLogsPermissions = getResourcePermissions('audit-logs');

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

  // ✅ Mocked Company Standard Logs
  const standardLogs: StandardLog[] = [
    {
      id: '1',
      timestamp: '2024-03-22 14:35:21',
      level: 'INFO',
      fullName: 'John Smith',
      role: 'Senior Developer',
      service: 'Authentication',
      module: 'UserLogin',
      message: 'User successfully logged in',
      details: {
        requestId: 'req_789abc123',
        userId: 'user_456def',
        ip: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        duration: 245,
        statusCode: 200,
        metadata: {
          loginMethod: 'email',
          deviceType: 'desktop',
          location: 'New York, US'
        }
      }
    },
    {
      id: '2',
      timestamp: '2024-03-22 14:32:18',
      level: 'WARNING',
      fullName: 'Sarah Johnson',
      role: 'Product Manager',
      service: 'Payment',
      module: 'TransactionProcessor',
      message: 'Payment processing took longer than expected',
      details: {
        requestId: 'req_123xyz789',
        userId: 'user_789ghi',
        duration: 5200,
        statusCode: 200,
        metadata: {
          amount: 199.99,
          currency: 'USD',
          paymentMethod: 'credit_card',
          gateway: 'stripe'
        }
      }
    },
    {
      id: '3',
      timestamp: '2024-03-22 14:28:45',
      level: 'ERROR',
      fullName: 'Michael Chen',
      role: 'Database Administrator',
      service: 'Database',
      module: 'ConnectionPool',
      message: 'Database connection timeout',
      details: {
        requestId: 'req_456def321',
        ip: '192.168.1.50',
        duration: 30000,
        statusCode: 500,
        stackTrace: 'ConnectionTimeoutException: Unable to acquire connection from pool\n    at DatabasePool.getConnection(DatabasePool.java:142)\n    at UserService.findById(UserService.java:89)',
        metadata: {
          poolSize: 20,
          activeConnections: 20,
          waitingRequests: 15,
          database: 'users_db'
        }
      }
    },
    {
      id: '4',
      timestamp: '2024-03-22 14:25:12',
      level: 'DEBUG',
      fullName: 'Emma Wilson',
      role: 'DevOps Engineer',
      service: 'Cache',
      module: 'RedisClient',
      message: 'Cache hit for user profile data',
      details: {
        requestId: 'req_987zyx654',
        userId: 'user_321abc',
        duration: 12,
        metadata: {
          cacheKey: 'user_profile_user_321abc',
          ttl: 3600,
          hitRate: 0.89
        }
      }
    },
    {
      id: '5',
      timestamp: '2024-03-22 14:20:33',
      level: 'INFO',
      fullName: 'David Rodriguez',
      role: 'API Developer',
      service: 'API Gateway',
      module: 'RequestRouter',
      message: 'API request routed successfully',
      details: {
        requestId: 'req_654fed987',
        ip: '203.0.113.25',
        userAgent: 'PostmanRuntime/7.32.3',
        duration: 89,
        statusCode: 200,
        metadata: {
          endpoint: '/api/v1/users/profile',
          method: 'GET',
          route: 'users-service',
          version: 'v1.2.3'
        }
      }
    }
  ];

  const DetailCard = ({ label = "", value = "", highlight = '' }) => (
    <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`font-mono text-sm font-semibold break-all ${highlight || 'text-gray-800 dark:text-white'}`}>
        {value}
      </p>
    </div>
  );

  DetailCard.propTypes = {
    label: PropTypes.string,
    value: PropTypes.string,
    highlight: PropTypes.string
  };


  const handleViewDetails = (log: StandardLog): void => {
    setSelectedLog(log);
    setDetailDialogOpen(true);
  };

  const handleCloseDialog = (): void => {
    setDetailDialogOpen(false);
    setSelectedLog(null);
  };

  const getLevelColor = (level: StandardLog['level']): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (level) {
      case 'INFO': return 'info';
      case 'WARNING': return 'warning';
      case 'ERROR': return 'error';
      case 'DEBUG': return 'secondary';
      default: return 'default';
    }
  };

  const formatDuration = (duration?: number): string => {
    if (!duration) return 'N/A';
    return duration > 1000 ? `${(duration / 1000).toFixed(2)}s` : `${duration}ms`;
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Audit Logs</h2>
        <div className="ml-auto flex gap-2">
          {auditLogsPermissions.canManage && (
            <>
              <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-[6px] transition cursor-pointer outline-none text-sm">
                Filter Logs
              </button>
              <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-[6px] transition cursor-pointer outline-none text-sm">
                Export CSV
              </button>
              <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-medium rounded-[6px] transition cursor-pointer outline-none text-sm">
                Archive Old Logs
              </button>
            </>
          )}
        </div>
      </div>

      <div className="wh-box mt-4">
        <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Audit Logs</h3>
          {auditLogsPermissions.canManage && (
            <div className="flex gap-2">
              <select className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800">
                <option value="all">All Levels</option>
                <option value="error">Errors Only</option>
                <option value="warning">Warnings</option>
                <option value="info">Info</option>
              </select>
              <select className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800">
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
          )}
        </div>
        {standardLogs.length === 0 ? (
          <Typography color="text.secondary">No audit logs found.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Service</TableCell>
                  <TableCell>Module</TableCell>
                  <TableCell>Message</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {standardLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="!align-middle">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="!align-middle">
                      <Chip
                        label={log.level}
                        size="small"
                        color={getLevelColor(log.level)}
                      />
                    </TableCell>
                    <TableCell className="!align-middle">
                      {log.fullName}
                    </TableCell>
                    <TableCell className="!align-middle">
                      {log.role}
                    </TableCell>
                    <TableCell className="!align-middle">
                      {log.service}
                    </TableCell>
                    <TableCell className="!align-middle">
                      {log.module}
                    </TableCell>
                    <TableCell className="!align-middle">
                      {log.message}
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
                            {log.level === 'ERROR' && (
                              <Button
                                variant="text"
                                size="small"
                                color="error"
                              >
                                Archive
                              </Button>
                            )}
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
      </div>

      {/* Bulk Management Section - Only for Manage Permission */}
      {auditLogsPermissions.canManage && (
        <div className="wh-box mt-6">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-4">
            Log Management Tools
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Retention Policy</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Manage log retention settings</p>
              <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                Configure →
              </button>
            </div>
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Alert Rules</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Set up automated alerts</p>
              <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                Manage →
              </button>
            </div>
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Bulk Export</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Export logs in bulk</p>
              <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                Export →
              </button>
            </div>
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Archive</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Archive old log entries</p>
              <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                Archive →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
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
                Log Details
              </h2>
              <span className="px-2 py-1 text-sm font-semibold bg-indigo-100 dark:bg-indigo-700 text-indigo-700 dark:text-white rounded">
                {selectedLog?.level}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">ID: {selectedLog?.id}</p>
              <IconButton onClick={handleCloseDialog} size="small">
                <X className="text-gray-500 dark:text-gray-300" />
              </IconButton>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1">
            {/* User Info */}
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-4 rounded grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">User</p>
                <p className="text-white font-semibold">{selectedLog?.fullName}</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{selectedLog?.role}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Timestamp</p>
                <p className="text-white font-semibold">{selectedLog?.timestamp}</p>
              </div>
            </div>

            {/* Service & Message */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Service</p>
                  <p className="text-indigo-600 dark:text-indigo-400 font-semibold">{selectedLog?.service}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Module</p>
                  <p className="text-indigo-600 dark:text-indigo-400 font-semibold">{selectedLog?.module}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Message</p>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-3 text-sm text-gray-800 dark:text-gray-200">
                  {selectedLog?.message}
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Technical Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {selectedLog?.details.requestId && (
                  <DetailCard label="Request ID" value={selectedLog.details.requestId} />
                )}
                {selectedLog?.details.userId && (
                  <DetailCard label="User ID" value={selectedLog.details.userId} />
                )}
                {selectedLog?.details.ip && (
                  <DetailCard label="IP Address" value={selectedLog.details.ip} />
                )}
                {selectedLog?.details.duration && (
                  <DetailCard
                    label="Duration"
                    value={formatDuration(selectedLog.details.duration)}
                    highlight={
                      selectedLog.details.duration > 1000 ? 'text-red-600' : 'text-green-600'
                    }
                  />
                )}
                {selectedLog?.details.statusCode && (
                  <DetailCard
                    label="Status Code"
                    value={String(selectedLog.details.statusCode)}
                    highlight={
                      selectedLog.details.statusCode >= 400 ? 'text-red-600' : 'text-green-600'
                    }
                  />
                )}
              </div>
            </div>

            {/* User Agent */}
            {selectedLog?.details.userAgent && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">User Agent</p>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-sm font-mono text-gray-700 dark:text-gray-300 break-words">
                  {selectedLog.details.userAgent}
                </div>
              </div>
            )}

            {/* Stack Trace */}
            {selectedLog?.details.stackTrace && (
              <div>
                <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">
                  Stack Trace
                </h3>
                <pre className="bg-black text-red-400 text-sm p-4 rounded overflow-x-auto font-mono">
                  {selectedLog.details.stackTrace}
                </pre>
              </div>
            )}

            {/* Additional Metadata */}
            {selectedLog?.details.metadata && Object.keys(selectedLog.details.metadata).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Additional Metadata
                </h3>
                <pre className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm p-4 rounded font-mono overflow-x-auto">
                  {JSON.stringify(selectedLog.details.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-between items-center">
            <div className="flex gap-2">
              {auditLogsPermissions.canManage && (
                <>
                  <button className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded text-sm">
                    Export Log
                  </button>
                  {selectedLog?.level === 'ERROR' && (
                    <button className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded text-sm">
                      Archive Error
                    </button>
                  )}
                  <button className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium px-4 py-2 rounded text-sm">
                    Create Alert
                  </button>
                </>
              )}
            </div>
            <button
              onClick={handleCloseDialog}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default AdminAuditLogsPage;