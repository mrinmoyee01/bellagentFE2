import { useState, useMemo, useCallback } from 'react';

import { useLazyGetUsersQuery } from '@/store/api/userApi';

interface Option {
  value: string;
  label: string;
}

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
      
      // If we get less than pageSize, we've reached the end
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

  const search = useCallback((newSearchValue: string) => {
    setSearchValue(newSearchValue);
    setCurrentPage(1);
    setHasMore(true);
    loadUsers(1, newSearchValue, true);
  }, [loadUsers]);

  const reset = useCallback(() => {
    setSearchValue('');
    setCurrentPage(1);
    setAllUsers([]);
    setHasMore(true);
    loadUsers(1, '', true);
  }, [loadUsers]);

  const userOptions: Option[] = useMemo(() => {
    return allUsers.map(user => ({
      value: user.id,
      label: user.fullName || user.email || 'Unknown User',
    }));
  }, [allUsers]);

  // Auto-load initial users
  const [hasInitialized, setHasInitialized] = useState(false);
  if (!hasInitialized && !isLoading) {
    setHasInitialized(true);
    loadUsers(1, '', true);
  }

  return {
    userOptions,
    loadMore,
    search,
    reset,
    hasMore,
    loading: isLoading || isFetching,
    searchValue,
  };
};