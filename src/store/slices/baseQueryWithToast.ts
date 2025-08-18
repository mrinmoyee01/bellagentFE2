import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  FetchArgs,
  BaseQueryApi,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";

// import { type RootState } from "@/store/store";   // commented to ignore circular dependency
import { clearPersistedAuth, updateTokens } from "./authSlice";
import { cookieStorage } from "@/store/cookieStorage.ts";
import { signOut } from "@/libs/supabase/auth";
import { IS_PRODUCTION } from "@/configs/env";

// Enhanced types for production middleware
export type FetchArgsWithSkipToast = FetchArgs & { 
  skipToast?: boolean;
  retryCount?: number;
  skipRetry?: boolean;
  priority?: 'low' | 'normal' | 'high';
  timeout?: number;
};

export interface TokenPayload {
  exp: number;
  iat: number;
  sub: string;
  [key: string]: any;
}

export interface ErrorClassification {
  type: 'network' | 'auth' | 'validation' | 'server' | 'client' | 'timeout' | 'unknown';
  severity: 'low' | 'medium' | 'high' | 'critical';
  retryable: boolean;
  userMessage: string;
  technicalMessage: string;
}

export interface RequestMetrics {
  startTime: number;
  endTime?: number;
  duration?: number;
  url: string;
  method: string;
  statusCode?: number;
  retryCount: number;
  fromCache?: boolean;
}

export interface MiddlewareConfig {
  baseUrl: string;
  logUserOutOn401?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  requestTimeout?: number;
  enableMetrics?: boolean;
  enableRequestLogging?: boolean;
  rateLimitConfig?: {
    windowMs: number;
    maxRequests: number;
  };
}

// Global state for middleware management
const middlewareState = {
  refreshTokenPromise: null as Promise<any> | null,
  isRefreshing: false,
  pendingRequests: new Map<string, { resolve: (value: any) => void; reject: (reason?: any) => void }[]>(),
  requestMetrics: new Map<string, RequestMetrics>(),
  rateLimiter: new Map<string, { requests: number[]; windowStart: number }>(),
  consecutiveFailures: 0,
  lastFailureTime: 0,
  circuitBreakerOpen: false,
};

// Circuit breaker constants
const CIRCUIT_BREAKER = {
  FAILURE_THRESHOLD: 5,
  RECOVERY_TIMEOUT: 30000, // 30 seconds
  HALF_OPEN_MAX_REQUESTS: 3,
} as const;

// Default configuration
const DEFAULT_CONFIG: Required<MiddlewareConfig> = {
  baseUrl: '',
  logUserOutOn401: true,
  maxRetries: 3,
  retryDelay: 1000,
  requestTimeout: 30000,
  enableMetrics: !IS_PRODUCTION,
  enableRequestLogging: !IS_PRODUCTION,
  rateLimitConfig: {
    windowMs: 60000, // 1 minute
    maxRequests: 100,
  },
};

// Utility functions for production middleware
class Logger {
  static info(message: string, data?: any) {
    if (DEFAULT_CONFIG.enableRequestLogging) {
      console.info(`[API] ${message}`, data);
    }
  }

  static warn(message: string, data?: any) {
    console.warn(`[API] ${message}`, data);
  }

  static error(message: string, error?: any) {
    console.error(`[API] ${message}`, error);
    
    // In production, you might want to send errors to monitoring service
    if (IS_PRODUCTION && typeof window !== 'undefined') {
      // Example: window.analytics?.track('API_Error', { message, error });
    }
  }

  static debug(message: string, data?: any) {
    if (!IS_PRODUCTION && DEFAULT_CONFIG.enableRequestLogging) {
      console.debug(`[API] ${message}`, data);
    }
  }
}

class TokenManager {
  static isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<TokenPayload>(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    } catch {
      return true;
    }
  }

  static getTokenTimeToExpiry(token: string): number {
    try {
      const decoded = jwtDecode<TokenPayload>(token);
      const currentTime = Date.now() / 1000;
      return Math.max(0, decoded.exp - currentTime);
    } catch {
      return 0;
    }
  }

  static shouldRefreshToken(token: string, thresholdSeconds: number = 300): boolean {
    return this.getTokenTimeToExpiry(token) < thresholdSeconds;
  }
}

class ErrorClassifier {
  static classify(error: FetchBaseQueryError): ErrorClassification {
    const status = error.status;
    
    if (typeof status === 'string') {
      if (status === 'FETCH_ERROR' || status === 'CUSTOM_ERROR') {
        return {
          type: 'network',
          severity: 'high',
          retryable: true,
          userMessage: 'Network connection issue. Please check your internet connection.',
          technicalMessage: `Network error: ${status}`,
        };
      }
      if (status === 'TIMEOUT_ERROR') {
        return {
          type: 'timeout',
          severity: 'medium',
          retryable: true,
          userMessage: 'Request timed out. Please try again.',
          technicalMessage: 'Request timeout',
        };
      }
    }

    if (typeof status === 'number') {
      if (status === 401) {
        return {
          type: 'auth',
          severity: 'high',
          retryable: false,
          userMessage: 'Authentication required. Please log in again.',
          technicalMessage: 'Unauthorized access',
        };
      }
      if (status === 403) {
        return {
          type: 'auth',
          severity: 'medium',
          retryable: false,
          userMessage: 'Access denied. You do not have permission for this action.',
          technicalMessage: 'Forbidden access',
        };
      }
      if (status >= 400 && status < 500) {
        return {
          type: 'client',
          severity: 'low',
          retryable: false,
          userMessage: 'Invalid request. Please check your input.',
          technicalMessage: `Client error: ${status}`,
        };
      }
      if (status >= 500) {
        return {
          type: 'server',
          severity: 'high',
          retryable: true,
          userMessage: 'Server error. Please try again later.',
          technicalMessage: `Server error: ${status}`,
        };
      }
    }

    return {
      type: 'unknown',
      severity: 'medium',
      retryable: true,
      userMessage: 'An unexpected error occurred. Please try again.',
      technicalMessage: 'Unknown error',
    };
  }
}

class RateLimiter {
  static checkRateLimit(url: string, config: MiddlewareConfig['rateLimitConfig']): boolean {
    if (!config) return true;
    
    const now = Date.now();
    const key = new URL(url, 'http://dummy.com').pathname;
    const limiterData = middlewareState.rateLimiter.get(key);
    
    if (!limiterData) {
      middlewareState.rateLimiter.set(key, {
        requests: [now],
        windowStart: now,
      });
      return true;
    }
    
    // Clean old requests outside the window
    const windowStart = now - config.windowMs;
    limiterData.requests = limiterData.requests.filter(time => time > windowStart);
    
    if (limiterData.requests.length >= config.maxRequests) {
      Logger.warn(`Rate limit exceeded for ${key}`, {
        requests: limiterData.requests.length,
        limit: config.maxRequests,
      });
      return false;
    }
    
    limiterData.requests.push(now);
    return true;
  }
}

class CircuitBreaker {
  static shouldAllowRequest(): boolean {
    const now = Date.now();
    
    if (middlewareState.circuitBreakerOpen) {
      if (now - middlewareState.lastFailureTime > CIRCUIT_BREAKER.RECOVERY_TIMEOUT) {
        Logger.info('Circuit breaker: Attempting recovery');
        middlewareState.circuitBreakerOpen = false;
        middlewareState.consecutiveFailures = 0;
        return true;
      }
      return false;
    }
    
    return true;
  }
  
  static recordSuccess(): void {
    middlewareState.consecutiveFailures = 0;
    if (middlewareState.circuitBreakerOpen) {
      Logger.info('Circuit breaker: Recovery successful');
      middlewareState.circuitBreakerOpen = false;
    }
  }
  
  static recordFailure(): void {
    middlewareState.consecutiveFailures++;
    middlewareState.lastFailureTime = Date.now();
    
    if (middlewareState.consecutiveFailures >= CIRCUIT_BREAKER.FAILURE_THRESHOLD) {
      Logger.error('Circuit breaker: Opening circuit due to consecutive failures', {
        failures: middlewareState.consecutiveFailures,
      });
      middlewareState.circuitBreakerOpen = true;
    }
  }
}

class MetricsCollector {
  static startRequest(args: FetchArgs, requestId: string): void {
    if (!DEFAULT_CONFIG.enableMetrics) return;
    
    const url = typeof args === 'string' ? args : args.url;
    const method = typeof args === 'string' ? 'GET' : (args.method || 'GET');
    
    middlewareState.requestMetrics.set(requestId, {
      startTime: Date.now(),
      url,
      method,
      retryCount: 0,
    });
  }
  
  static endRequest(requestId: string, statusCode?: number): void {
    if (!DEFAULT_CONFIG.enableMetrics) return;
    
    const metrics = middlewareState.requestMetrics.get(requestId);
    if (metrics) {
      metrics.endTime = Date.now();
      metrics.duration = metrics.endTime - metrics.startTime;
      metrics.statusCode = statusCode;
      
      Logger.debug('Request metrics', metrics);
      
      // Clean up metrics after logging
      setTimeout(() => {
        middlewareState.requestMetrics.delete(requestId);
      }, 60000); // Keep for 1 minute
    }
  }
}

function createBaseQueryWithToastImpl(config: MiddlewareConfig) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  const rawBase = fetchBaseQuery({
    baseUrl: finalConfig.baseUrl,
    timeout: finalConfig.requestTimeout,
    prepareHeaders: (headers, { getState }) => {
      // First try to get token from Redux state
      let token = (getState() as any)?.auth?.token;
      
      // If not in Redux, try to get from localStorage (for hard refresh scenarios)
      if (!token) {
        token = localStorage.getItem('bellagent_token');
      }
      
      if (token) {
        // Validate token before using
        if (!TokenManager.isTokenExpired(token)) {
          headers.set('Authorization', `Bearer ${token}`);
        } else {
          Logger.warn('Token expired, will be refreshed automatically');
        }
      }
      
      // Add standard headers
      headers.set('Content-Type', 'application/json');
      headers.set('X-Client-Version', '1.0.0');
      headers.set('X-Request-ID', Math.random().toString(36).substr(2, 9));
      
      return headers;
    },
  });

  // Helper function for retry logic with exponential backoff
  const executeWithRetry = async (
    args: FetchArgs,
    api: BaseQueryApi,
    extraOptions: object,
    retryCount: number = 0
  ): Promise<any> => {
    const delay = finalConfig.retryDelay * Math.pow(2, retryCount);
    const jitter = Math.random() * 1000; // Add jitter to prevent thundering herd
    
    if (retryCount > 0) {
      Logger.info(`Retrying request (attempt ${retryCount + 1})`, { args, delay: delay + jitter });
      await new Promise(resolve => setTimeout(resolve, delay + jitter));
    }
    
    return rawBase(args, api, extraOptions);
  };
  
  // Helper function to handle concurrent token refresh
  const handleTokenRefresh = async (api: BaseQueryApi, extraOptions: object): Promise<boolean> => {
    const state = api.getState() as any;
    const refreshToken = state?.auth?.refreshToken || localStorage.getItem('bellagent_refresh_token');
    
    if (!refreshToken) {
      Logger.error('No refresh token available for renewal');
      return false;
    }
    
    // If already refreshing, wait for the existing promise
    if (middlewareState.isRefreshing && middlewareState.refreshTokenPromise) {
      try {
        await middlewareState.refreshTokenPromise;
        return true;
      } catch {
        return false;
      }
    }
    
    // Start refresh process
    middlewareState.isRefreshing = true;
    middlewareState.refreshTokenPromise = (async () => {
      try {
        Logger.info('Starting token refresh process');
        
        const refreshResult = await rawBase(
          {
            url: '/auth/refresh-token',
            method: 'POST',
            body: { refreshToken }
          },
          api,
          extraOptions
        );

        if ('data' in refreshResult && refreshResult.data) {
          const refreshData = refreshResult.data as any;
          
          if (refreshData.success) {
            const { accessToken, refreshToken: newRefreshToken } = refreshData.data;
            
            // Update tokens in Redux state
            api.dispatch(updateTokens({
              token: accessToken,
              refreshToken: newRefreshToken
            }));
            
            // Update localStorage
            localStorage.setItem('bellagent_token', accessToken);
            localStorage.setItem('bellagent_refresh_token', newRefreshToken);
            
            Logger.info('Token refresh successful');
            return true;
          }
        }
        
        throw new Error('Token refresh failed - invalid response');
      } catch (error) {
        Logger.error('Token refresh failed', error);
        throw error;
      } finally {
        middlewareState.isRefreshing = false;
        middlewareState.refreshTokenPromise = null;
      }
    })();
    
    try {
      await middlewareState.refreshTokenPromise;
      return true;
    } catch {
      return false;
    }
  };

  return async (
    args: string | FetchArgsWithSkipToast,
    api: BaseQueryApi,
    extraOptions: object
  ) => {
    // Extract custom options
    let skipToast = false;
    let skipRetry = false;
    let maxRetries = finalConfig.maxRetries;
    let priority: 'low' | 'normal' | 'high' = 'normal';
    let realArgs = args;
    
    if (typeof args === 'object' && args !== null) {
      const {
        skipToast: _skipToast,
        skipRetry: _skipRetry,
        priority: _priority,
        // retryCount and timeout are extracted but not used in current implementation
        retryCount: _retryCount, // eslint-disable-line @typescript-eslint/no-unused-vars
        timeout: _timeout, // eslint-disable-line @typescript-eslint/no-unused-vars
        ...rest
      } = args;
      
      skipToast = _skipToast ?? false;
      skipRetry = _skipRetry ?? false;
      priority = _priority ?? 'normal';
      realArgs = rest;
    }
    
    const requestId = Math.random().toString(36).substr(2, 9);
    const url = typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url || 'unknown';
    
    // Check circuit breaker
    if (!CircuitBreaker.shouldAllowRequest()) {
      Logger.error('Circuit breaker open - rejecting request', { url });
      return {
        error: {
          status: 'CUSTOM_ERROR',
          error: 'Service temporarily unavailable due to high error rate',
          data: { type: 'circuit_breaker' }
        }
      };
    }
    
    // Check rate limiting
    if (!RateLimiter.checkRateLimit(url, finalConfig.rateLimitConfig)) {
      return {
        error: {
          status: 429,
          error: 'Rate limit exceeded',
          data: { type: 'rate_limit' }
        }
      };
    }
    
    // Start metrics collection
    MetricsCollector.startRequest(realArgs as FetchArgs, requestId);
    
    Logger.debug('Starting API request', {
      requestId,
      url,
      method: typeof realArgs === 'object' ? realArgs.method : 'GET',
      priority
    });
    
    let result: any;
    // let lastError: any; // Removed unused variable
    
    // Retry loop with exponential backoff
    for (let attempt = 0; attempt <= (skipRetry ? 0 : maxRetries); attempt++) {
      try {
        result = await executeWithRetry(realArgs as FetchArgs, api, extraOptions, attempt);
        
        // Record success for circuit breaker
        CircuitBreaker.recordSuccess();
        
        // End metrics collection
        MetricsCollector.endRequest(
          requestId,
          'data' in result ? 200 : ('error' in result && typeof result.error === 'object' && 'status' in result.error) ? result.error.status as number : undefined
        );
        
        break; // Success - exit retry loop
        
      } catch (error) {
        // lastError = error; // Removed unused variable
        Logger.warn(`Request attempt ${attempt + 1} failed`, { requestId, error });
        
        if (attempt === maxRetries) {
          CircuitBreaker.recordFailure();
          MetricsCollector.endRequest(requestId, 500);
          
          result = {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'Request failed after all retry attempts',
              data: error
            }
          };
        }
      }
    }

    // Handle 401 errors with token refresh logic
    if ('error' in result && result.error) {
      const err = result.error as FetchBaseQueryError & { data?: any };
      const errorClassification = ErrorClassifier.classify(err);
      
      Logger.debug('Request completed with error', {
        requestId,
        error: errorClassification,
        url
      });
      
      // Skip token refresh for specific endpoints
      const skipRefreshForUrls = ['/auth/login', '/auth/signup', '/auth/refresh-token', '/auth/me', '/me'];
      const shouldSkipRefresh = skipRefreshForUrls.some(skipUrl => url && url.includes(skipUrl));

      if (err.status === 401 && !shouldSkipRefresh && finalConfig.logUserOutOn401) {
        Logger.info('Attempting token refresh for 401 error', { requestId, url });
        
        const refreshSuccess = await handleTokenRefresh(api, extraOptions);
        
        if (refreshSuccess) {
          try {
            // Retry the original request with new token
            const state = api.getState() as any;
            const newToken = state?.auth?.token;
            
            const retryArgs = typeof realArgs === 'string' 
              ? realArgs 
              : {
                  ...realArgs,
                  headers: {
                    ...((realArgs as any)?.headers || {}),
                    Authorization: `Bearer ${newToken}`
                  }
                };
            
            Logger.info('Retrying original request with refreshed token', { requestId });
            result = await rawBase(retryArgs as any, api, extraOptions);
            
            if ('data' in result) {
              Logger.info('Request successful after token refresh', { requestId });
              CircuitBreaker.recordSuccess();
            }
          } catch (retryError) {
            Logger.error('Retry after token refresh failed', { requestId, retryError });
            await performSecureLogout(api);
            return result;
          }
        } else {
          // Token refresh failed, logout user
          await performSecureLogout(api);
          return result;
        }
      }

      // Handle /me API - ANY error on /me = logout
      if (url && (url.includes('/auth/me') || url.endsWith('/me'))) {
        Logger.warn('/me endpoint failed - logging out user', { requestId, error: err });
        await performSecureLogout(api);
        return result;
      }

      // Show error toast with classified message
      if (!skipToast && errorClassification.userMessage) {
        toast.error(errorClassification.userMessage);
      }
    }
    // Success toast only for mutations
    else if (api.type === 'mutation' && !skipToast && 'data' in result) {
      const data = result.data as any;
      const successMessage =
        data && typeof data === "object" && "message" in data
          ? data.message
          : "";
      if (successMessage) {
        toast.success(successMessage);
      }
    }

    Logger.debug('Request completed successfully', {
      requestId,
      hasData: 'data' in result,
      url
    });

    return result;

  };
}

// Enhanced secure logout function
async function performSecureLogout(api: BaseQueryApi): Promise<void> {
  // Prevent multiple logout calls
  if (middlewareState.isRefreshing) {
    Logger.warn('Logout called during token refresh - aborting refresh');
    middlewareState.isRefreshing = false;
    middlewareState.refreshTokenPromise = null;
  }
  
  if ((window as any)._loggingOut) {
    return;
  }
  (window as any)._loggingOut = true;
  
  Logger.info('Performing secure logout with OAuth session termination');
  
  try {
    // CRITICAL: First sign out from Supabase to terminate OAuth sessions
    // This is essential for Google OAuth logout to work properly
    Logger.info('Signing out from Supabase OAuth session...');
    try {
      const { error: supabaseError } = await signOut();
      if (supabaseError) {
        Logger.warn('Supabase signOut error (continuing with cleanup):', supabaseError);
      } else {
        Logger.info('Supabase OAuth session terminated successfully');
      }
    } catch (supabaseError) {
      Logger.error('Error terminating Supabase session:', supabaseError);
    }
    
    // Clear all possible auth storage with error handling
    Logger.info('Clearing authentication storage...');
    const cleanupTasks = [
      cookieStorage.removeItem('auth').catch(() => {}),
      Promise.resolve(localStorage.removeItem('bellagent_token')),
      Promise.resolve(localStorage.removeItem('bellagent_refresh_token')),
      Promise.resolve(localStorage.removeItem('bellagent_user')),
      Promise.resolve(localStorage.removeItem('persist:auth')),
      Promise.resolve(localStorage.removeItem('persist:root')),
    ];
    
    await Promise.allSettled(cleanupTasks);
    
    // Clear session storage (important for OAuth tokens)
    try {
      sessionStorage.clear();
      Logger.info('Session storage cleared');
    } catch (e) {
      Logger.warn('Failed to clear session storage', e);
    }
    
    // Clear middleware state
    middlewareState.pendingRequests.clear();
    middlewareState.requestMetrics.clear();
    middlewareState.consecutiveFailures = 0;
    middlewareState.circuitBreakerOpen = false;
    
    // Dispatch logout
    api.dispatch(clearPersistedAuth());
    
    Logger.info('Secure logout completed - redirecting to login');
    
    // Small delay to ensure storage is cleared and state is updated
    setTimeout(() => {
      window.location.replace('/auth/login');
    }, 100);
    
  } catch (error) {
    Logger.error('Error during secure logout process', error);
    
    // Even if there are errors, still attempt Supabase logout
    try {
      await signOut();
    } catch (supabaseError) {
      Logger.error('Failed to sign out from Supabase during error recovery', supabaseError);
    }
    
    // Force redirect even if cleanup fails
    window.location.replace('/auth/login');
  }
}

// Utility function to create request queue for handling concurrent requests
function createRequestQueue() {
  const queue = new Map<string, Promise<any>>();
  
  return {
    add: <T>(key: string, promiseFactory: () => Promise<T>): Promise<T> => {
      if (queue.has(key)) {
        return queue.get(key) as Promise<T>;
      }
      
      const promise = promiseFactory().finally(() => {
        queue.delete(key);
      });
      
      queue.set(key, promise);
      return promise;
    },
    clear: (): void => queue.clear(),
    size: (): number => queue.size,
  };
}

// Global request queue for deduplication
const requestQueue = createRequestQueue();

// Enhanced middleware factory with full configuration support
export function createEnterpriseBaseQuery(config: Partial<MiddlewareConfig> = {}) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  if (!finalConfig.baseUrl) {
    throw new Error('baseUrl is required for middleware configuration');
  }
  return createBaseQueryWithToastImpl(finalConfig as MiddlewareConfig);
}

// Main export function with proper typing
export function createBaseQueryWithToast(config: Partial<MiddlewareConfig> & { baseUrl: string }) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  return createBaseQueryWithToastImpl(finalConfig as MiddlewareConfig);
}

// Export utility functions for external use
export const MiddlewareUtils = {
  Logger,
  TokenManager,
  ErrorClassifier,
  RateLimiter,
  CircuitBreaker,
  MetricsCollector,
};

// Export middleware state for monitoring (read-only)
export const getMiddlewareState = () => ({
  isRefreshing: middlewareState.isRefreshing,
  circuitBreakerOpen: middlewareState.circuitBreakerOpen,
  consecutiveFailures: middlewareState.consecutiveFailures,
  pendingRequestsCount: middlewareState.pendingRequests.size,
  activeRequestsCount: middlewareState.requestMetrics.size,
  queueSize: requestQueue.size(),
});

// Middleware health check
export const healthCheck = () => {
  const state = getMiddlewareState();
  const isHealthy = !state.circuitBreakerOpen && state.consecutiveFailures < 3;
  
  return {
    healthy: isHealthy,
    state,
    timestamp: new Date().toISOString(),
  };
};

if (!IS_PRODUCTION) {
  // Development-only debugging
  (window as any).__bellagentMiddleware = {
    getState: getMiddlewareState,
    healthCheck,
    utils: MiddlewareUtils,
  };
}
