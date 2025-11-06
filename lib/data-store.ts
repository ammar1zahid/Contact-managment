import { Contact, Task } from '@/types';
import { generateContacts, generateTasks } from './data-generator';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONTACTS_FILE = path.join(DATA_DIR, 'contacts.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');

// In-memory storage
let contactsData: Contact[] = [];
let tasksData: Task[] = [];
let initialized = false;

// Initialize data
export async function initializeData() {
  if (initialized) return;

  try {
    // Ensure data directory exists
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    // Load or generate contacts
    if (fs.existsSync(CONTACTS_FILE)) {
      const contactsJson = fs.readFileSync(CONTACTS_FILE, 'utf-8');
      contactsData = JSON.parse(contactsJson);
    } else {
      contactsData = generateContacts(10000);
      fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contactsData, null, 2));
    }

    // Load or generate tasks
    if (fs.existsSync(TASKS_FILE)) {
      const tasksJson = fs.readFileSync(TASKS_FILE, 'utf-8');
      tasksData = JSON.parse(tasksJson);
    } else {
      tasksData = generateTasks(contactsData, 3);
      fs.writeFileSync(TASKS_FILE, JSON.stringify(tasksData, null, 2));
    }

    initialized = true;
  } catch (error) {
    console.error('Error initializing data:', error);
    // Fallback to in-memory generation
    contactsData = generateContacts(10000);
    tasksData = generateTasks(contactsData, 3);
    initialized = true;
  }
}

// Contact operations
export async function getContacts({
  page = 1,
  limit = 50,
  search = '',
  sortField = 'lastName',
  sortDirection = 'asc',
}: {
  page?: number;
  limit?: number;
  search?: string;
  sortField?: keyof Contact;
  sortDirection?: 'asc' | 'desc';
} = {}) {
  await initializeData();

  let filtered = [...contactsData];

  // Search
  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(
      (contact) =>
        contact.firstName.toLowerCase().includes(searchLower) ||
        contact.lastName.toLowerCase().includes(searchLower) ||
        contact.email.toLowerCase().includes(searchLower) ||
        contact.company.toLowerCase().includes(searchLower) ||
        contact.phone.includes(searchLower)
    );
  }

  // Sort
  filtered.sort((a, b) => {
    const aValue = String(a[sortField]).toLowerCase();
    const bValue = String(b[sortField]).toLowerCase();

    if (sortDirection === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Paginate
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedContacts = filtered.slice(startIndex, endIndex);

  return {
    contacts: paginatedContacts,
    total: filtered.length,
    page,
    totalPages: Math.ceil(filtered.length / limit),
    hasMore: endIndex < filtered.length,
  };
}

export async function getContactById(id: string): Promise<Contact | null> {
  await initializeData();
  return contactsData.find((c) => c.id === id) || null;
}

// Task operations
export async function getTasksByContactId(contactId: string): Promise<Task[]> {
  await initializeData();
  return tasksData.filter((t) => t.contactId === contactId);
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  await initializeData();

  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasksData.push(newTask);

  // Persist to file
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasksData, null, 2));
  } catch (error) {
    console.error('Error saving tasks:', error);
  }

  return newTask;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  await initializeData();

  const index = tasksData.findIndex((t) => t.id === id);
  if (index === -1) return null;

  tasksData[index] = {
    ...tasksData[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  // Persist to file
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasksData, null, 2));
  } catch (error) {
    console.error('Error saving tasks:', error);
  }

  return tasksData[index];
}

export async function deleteTask(id: string): Promise<boolean> {
  await initializeData();

  const index = tasksData.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasksData.splice(index, 1);

  // Persist to file
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasksData, null, 2));
  } catch (error) {
    console.error('Error saving tasks:', error);
  }

  return true;
}

export async function toggleTaskCompletion(id: string): Promise<Task | null> {
  await initializeData();

  const task = tasksData.find((t) => t.id === id);
  if (!task) return null;

  return updateTask(id, { completed: !task.completed });
}

// Simulate API failures for testing
export function simulateFailure(failureRate: number = 0.1): boolean {
  return Math.random() < failureRate;
}
