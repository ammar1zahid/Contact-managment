'use client';

import { useState, useCallback } from 'react';
import { Contact, ContactsResponse, ApiError } from '@/types';

interface UseContactsOptions {
  initialPage?: number;
  initialLimit?: number;
  initialSearch?: string;
  initialSortField?: keyof Contact;
  initialSortDirection?: 'asc' | 'desc';
}

export function useContacts(options: UseContactsOptions = {}) {
  const {
    initialPage = 1,
    initialLimit = 50,
    initialSearch = '',
    initialSortField = 'lastName',
    initialSortDirection = 'asc',
  } = options;

  const [data, setData] = useState<ContactsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const [page, setPage] = useState(initialPage);
  const [limit] = useState(initialLimit);
  const [search, setSearch] = useState(initialSearch);
  const [sortField, setSortField] = useState<keyof Contact>(initialSortField);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(initialSortDirection);

  const fetchContacts = useCallback(
    async (simulateError = false) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: search,
          sortField: sortField,
          sortDirection: sortDirection,
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/contacts?${params.toString()}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err as ApiError || { error: 'Error', message: 'Failed to fetch contacts', statusCode: 500 });
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search, sortField, sortDirection]
  );

  const handleSort = useCallback((field: keyof Contact) => {
    setSortField((prevField) => {
      if (prevField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortDirection('asc');
      }
      return field;
    });
  }, []);

  const retry = useCallback(() => {
    fetchContacts();
  }, [fetchContacts]);

  return {
    data,
    loading,
    error,
    page,
    search,
    sortField,
    sortDirection,
    setPage,
    setSearch,
    handleSort,
    fetchContacts,
    retry,
  };
}
