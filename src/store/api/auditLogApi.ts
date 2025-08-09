import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { API_AUDIT_LOG_PATHS } from "@/configs/endpoints";

export interface AuditLogEntry {
  action: string;
  module: string;
  description: string;
  metadata: {
    ip?: string;
    browser?: string;
    [key: string]: any;
  };
  userId: string;
  timestamp?: string;
  id?: string;
}

export interface AuditLogResponse {
  total: number;
  page: number;
  limit: number;
  data: AuditLogEntry[];
}

export interface AuditLogFilters {
  search?: string;
  module?: string[];
  userId?: string;
  page?: number;
  limit?: number;
}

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

        return {
          url: `${API_AUDIT_LOG_PATHS.GET_ALL.path}${params.toString() ? `?${params.toString()}` : ''}`,
          method: API_AUDIT_LOG_PATHS.GET_ALL.method,
        };
      },
      providesTags: ['AuditLog'],
      keepUnusedDataFor: 300,
      transformResponse: (response: ApiResponse<AuditLogResponse>) => response,
    }),
  }),
});

export const {
  useGetAuditLogsQuery,
  useLazyGetAuditLogsQuery,
} = auditLogApi;