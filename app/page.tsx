'use client';

import { useEffect, useState } from 'react';
import { Contact } from '@/types';
import { useContacts } from '@/hooks/useContacts';
import { useTasks } from '@/hooks/useTasks';
import { ContactCard } from '@/components/ContactCard';
import { TaskItem } from '@/components/TaskItem';
import { ErrorState, EmptyState, LoadingSpinner } from '@/components/UIStates';

export default function ContactsPage() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const {
    data: contactsData,
    loading: contactsLoading,
    error: contactsError,
    page,
    search,
    sortField,
    sortDirection,
    setPage,
    setSearch,
    handleSort,
    fetchContacts,
    retry: retryContacts,
  } = useContacts();

  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    fetchTasks,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    retry: retryTasks,
  } = useTasks(selectedContact?.id || '');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Apply search
  useEffect(() => {
    setSearch(debouncedSearch);
    setPage(1);
  }, [debouncedSearch, setSearch, setPage]);

  // Fetch contacts on mount and when params change
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Fetch tasks when contact is selected
  useEffect(() => {
    if (selectedContact) {
      fetchTasks();
    }
  }, [selectedContact, fetchTasks]);

  // Task form state
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: new Date().toISOString().split('T')[0],
  });

  const handleCreateTask = async () => {
    if (!selectedContact || !taskForm.title.trim()) return;

    try {
      await createTask({
        contactId: selectedContact.id,
        title: taskForm.title,
        description: taskForm.description,
        priority: taskForm.priority,
        dueDate: new Date(taskForm.dueDate).toISOString(),
        completed: false,
      });

      setTaskForm({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0],
      });
      setShowTaskForm(false);
    } catch (error) {
      console.error('Failed to create task:', error);
      alert('Failed to create task. Please try again.');
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedContact) {
        setSelectedContact(null);
        setShowTaskForm(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedContact]);

  const sortableFields: Array<{ key: keyof Contact; label: string }> = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'company', label: 'Company' },
    { key: 'email', label: 'Email' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Contacts List Sidebar */}
      <div className="flex w-full flex-col border-r border-gray-300 bg-white lg:w-1/2">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white p-4 shadow-sm">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Contacts</h1>

          {/* Search */}
          <div className="mb-4">
            <label htmlFor="search" className="sr-only">
              Search contacts
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search contacts..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              aria-label="Search contacts by name, email, company, or phone"
            />
          </div>

          {/* Sort Controls */}
          <div className="flex flex-wrap gap-2">
            <label htmlFor="sort-field" className="sr-only">
              Sort by
            </label>
            <select
              id="sort-field"
              value={sortField}
              onChange={(e) => handleSort(e.target.value as keyof Contact)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              aria-label="Sort contacts by field"
            >
              {sortableFields.map((field) => (
                <option key={field.key} value={field.key}>
                  {field.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => handleSort(sortField)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              aria-label={`Sort ${sortDirection === 'asc' ? 'descending' : 'ascending'}`}
            >
              {sortDirection === 'asc' ? '↑ Ascending' : '↓ Descending'}
            </button>
          </div>

          {/* Results Count */}
          {contactsData && (
            <p className="mt-3 text-sm text-gray-600">
              Showing {contactsData.contacts.length} of {contactsData.total} contacts
            </p>
          )}
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {contactsLoading && <LoadingSpinner />}

          {contactsError && (
            <ErrorState
              title="Failed to load contacts"
              message={contactsError.message}
              onRetry={retryContacts}
            />
          )}

          {!contactsLoading && !contactsError && contactsData && contactsData.contacts.length === 0 && (
            <EmptyState
              title="No contacts found"
              message={search ? `No contacts match "${search}"` : 'No contacts available'}
            />
          )}

          {!contactsLoading && !contactsError && contactsData && contactsData.contacts.length > 0 && (
            <div className="space-y-2 p-4">
              {contactsData.contacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  onClick={setSelectedContact}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {contactsData && contactsData.totalPages > 1 && (
          <div className="border-t border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Previous page"
              >
                Previous
              </button>

              <span className="text-sm text-gray-700">
                Page {page} of {contactsData.totalPages}
              </span>

              <button
                onClick={() => setPage(Math.min(contactsData.totalPages, page + 1))}
                disabled={page === contactsData.totalPages}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Contact Details & Tasks Panel */}
      <div className="hidden w-1/2 flex-col overflow-y-auto bg-gray-50 lg:flex">
        {!selectedContact ? (
          <EmptyState
            title="No contact selected"
            message="Select a contact from the list to view their details and manage tasks"
          />
        ) : (
          <div className="p-6">
            {/* Contact Details */}
            <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedContact.firstName} {selectedContact.lastName}
                  </h2>
                  <p className="text-gray-600">{selectedContact.jobTitle}</p>
                  <p className="font-medium text-gray-700">{selectedContact.company}</p>
                </div>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close contact details"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <a href={`mailto:${selectedContact.email}`} className="text-blue-600 hover:underline">
                    {selectedContact.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <a href={`tel:${selectedContact.phone}`} className="text-blue-600 hover:underline">
                    {selectedContact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>
                    {selectedContact.address}, {selectedContact.city}, {selectedContact.state} {selectedContact.zipCode}
                  </span>
                </div>
              </div>
            </div>

            {/* Tasks Section */}
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Tasks</h3>
              <button
                onClick={() => setShowTaskForm(!showTaskForm)}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label={showTaskForm ? 'Cancel new task' : 'Add new task'}
              >
                {showTaskForm ? 'Cancel' : '+ Add Task'}
              </button>
            </div>

            {/* New Task Form */}
            {showTaskForm && (
              <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 font-semibold text-gray-900">New Task</h4>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="task-title" className="block text-sm font-medium text-gray-700">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="task-title"
                      type="text"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="task-description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      id="task-description"
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      rows={3}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="task-priority" className="block text-sm font-medium text-gray-700">
                        Priority
                      </label>
                      <select
                        id="task-priority"
                        value={taskForm.priority}
                        onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as 'low' | 'medium' | 'high' })}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="task-due-date" className="block text-sm font-medium text-gray-700">
                        Due Date
                      </label>
                      <input
                        id="task-due-date"
                        type="date"
                        value={taskForm.dueDate}
                        onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleCreateTask}
                    disabled={!taskForm.title.trim()}
                    className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Create Task
                  </button>
                </div>
              </div>
            )}

            {/* Tasks List */}
            {tasksLoading && <LoadingSpinner />}

            {tasksError && (
              <ErrorState
                title="Failed to load tasks"
                message={tasksError.message}
                onRetry={retryTasks}
              />
            )}

            {!tasksLoading && !tasksError && tasks.length === 0 && (
              <EmptyState
                title="No tasks yet"
                message="Create a new task to get started"
                actionLabel="Add Task"
                onAction={() => setShowTaskForm(true)}
              />
            )}

            {!tasksLoading && !tasksError && tasks.length > 0 && (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onEdit={updateTask}
                    onDelete={deleteTask}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
