import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export function usePagination(initialPageSize: number = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalPages = (total: number) => Math.ceil(total / pageSize);

  const paginatedData = <T>(data: T[]): T[] => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  };

  const goToPage = (newPage: number, total: number) => {
    const maxPage = Math.ceil(total / pageSize);
    setPage(Math.max(1, Math.min(newPage, maxPage)));
  };

  const nextPage = (total: number) => goToPage(page + 1, total);
  const prevPage = () => goToPage(page - 1);

  const resetPage = () => setPage(1);

  return {
    page,
    pageSize,
    setPageSize,
    totalPages,
    paginatedData,
    goToPage,
    nextPage,
    prevPage,
    resetPage,
  };
}
