export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  createdAt: string;
}

export interface Task {
  id: string;
  contactId: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactWithTasks extends Contact {
  tasks: Task[];
}

export type SortField = keyof Contact;
export type SortDirection = 'asc' | 'desc';

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface SearchParams {
  query: string;
  field?: keyof Contact;
}

export interface SortParams {
  field: SortField;
  direction: SortDirection;
}

export interface ContactsResponse {
  contacts: Contact[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
