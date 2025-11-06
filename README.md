# Contact & Task Manager

A modern, full-featured contact and task management application built with Next.js 14, TypeScript, and Tailwind CSS. This application demonstrates advanced React patterns, performance optimization, and enterprise-level code architecture.

## 🚀 Features

### Contact Management
- **Large Dataset Handling**: Efficiently manages 10,000+ contacts with optimized rendering
- **Advanced Search**: Real-time search across multiple fields (name, email, company, phone)
- **Flexible Sorting**: Sort by name, email, company, or phone with ascending/descending order
- **Pagination**: Server-side pagination for optimal performance
- **Responsive Design**: Fully responsive layout that works on mobile, tablet, and desktop

### Task Management
- **Full CRUD Operations**: Create, read, update, and delete tasks
- **Optimistic UI Updates**: Instant feedback with automatic rollback on errors
- **Task Prioritization**: Low, medium, and high priority levels with visual indicators
- **Inline Editing**: Edit tasks directly in the list view
- **Task Completion**: Toggle task completion status with a single click
- **Contact Association**: Tasks are linked to specific contacts

### Technical Highlights
- **Performance Optimized**: Debounced search (300ms), memoized components, efficient re-renders
- **Error Handling**: Comprehensive error states with retry functionality
- **Accessibility**: ARIA labels, keyboard navigation, semantic HTML
- **Type Safety**: Full TypeScript coverage with strict mode enabled
- **Code Quality**: ESLint and Prettier configured for consistent code style
- **API Routes**: RESTful API endpoints with Zod validation
- **State Management**: Custom React hooks with optimistic updates pattern

## 📋 Requirements

- Node.js 18.17 or later
- npm 9.0 or later

## 🛠️ Installation

1. **Clone the repository** (or navigate to the project directory):
```bash
cd contact-task-manager
```

2. **Install dependencies**:
```bash
npm install
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open your browser** and navigate to [http://localhost:3000](http://localhost:3000)

## 📂 Project Structure

```
contact-task-manager/
├── app/
│   ├── api/                      # API route handlers
│   │   ├── contacts/            # Contact endpoints
│   │   │   ├── route.ts         # GET /api/contacts (list with search/sort/pagination)
│   │   │   └── [id]/route.ts    # GET /api/contacts/:id (single contact)
│   │   └── tasks/
│   │       └── route.ts         # CRUD operations for tasks
│   ├── globals.css              # Global styles and Tailwind directives
│   ├── layout.tsx               # Root layout component
│   └── page.tsx                 # Main application page
├── components/
│   ├── ContactCard.tsx          # Contact list item component
│   ├── TaskItem.tsx             # Task list item with inline editing
│   └── UIStates.tsx             # Reusable loading, error, and empty states
├── hooks/
│   ├── useContacts.ts           # Contact management hook with search/sort/pagination
│   └── useTasks.ts              # Task management hook with optimistic updates
├── lib/
│   ├── data-generator.ts        # Generates 10k+ mock contacts and tasks
│   └── data-store.ts            # In-memory data store with file persistence
├── types/
│   └── index.ts                 # TypeScript type definitions
└── data/                         # Auto-generated data files (git-ignored)
```

## 🎯 Available Scripts

```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm start            # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

## 🔌 API Endpoints

### Contacts

#### `GET /api/contacts`
Retrieve a paginated list of contacts with optional search and sorting.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `search` (string): Search query (searches name, email, company, phone)
- `sortField` (string): Field to sort by (name, email, company, phone)
- `sortDirection` (string): Sort direction (asc, desc)

**Response:**
```json
{
  "contacts": [...],
  "total": 10000,
  "page": 1,
  "limit": 20,
  "totalPages": 500
}
```

#### `GET /api/contacts/:id`
Retrieve a single contact by ID.

### Tasks

#### `GET /api/tasks?contactId=:id`
Retrieve all tasks for a specific contact.

#### `POST /api/tasks`
Create a new task.

**Body:**
```json
{
  "contactId": "string",
  "title": "string",
  "description": "string",
  "priority": "low" | "medium" | "high"
}
```

#### `PATCH /api/tasks/:id`
Update a task or toggle its completion status.

**Body (Update):**
```json
{
  "title": "string",
  "description": "string",
  "priority": "low" | "medium" | "high"
}
```

**Body (Toggle):**
```json
{
  "action": "toggle"
}
```

#### `DELETE /api/tasks/:id`
Delete a task.

## 🏗️ Architecture Decisions

### Data Management
- **In-Memory Store**: Fast read/write operations with JSON file persistence
- **Lazy Loading**: Contacts are generated only when first accessed
- **Server-Side Operations**: Search, sort, and pagination handled on the server

### Performance Optimizations
- **Debounced Search**: 300ms delay prevents excessive API calls
- **Memoized Components**: React.memo prevents unnecessary re-renders
- **Optimistic Updates**: Immediate UI feedback for better user experience
- **Efficient State Updates**: Minimal re-renders using proper state management

### Code Quality
- **TypeScript Strict Mode**: Catches errors at compile time
- **Custom Hooks**: Encapsulates complex logic for reusability
- **Error Boundaries**: Graceful error handling throughout the app
- **Validation**: Zod schemas validate all API inputs

## 🎨 Technologies Used

- **[Next.js 14](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Zod](https://zod.dev/)** - TypeScript-first schema validation
- **[React Window](https://github.com/bvaughn/react-window)** - Virtualized list rendering (installed but optional)

## 🔐 Data Persistence

The application uses an in-memory data store with optional file persistence:
- Data is stored in `data/contacts.json` and `data/tasks.json`
- Files are created automatically on first run
- Changes are persisted to disk for data durability
- The `data/` directory is git-ignored

## 🚢 Deployment

This application can be deployed to any platform that supports Next.js:

### Vercel (Recommended)
The easiest deployment option:
```bash
npm install -g vercel
vercel
```

### Other Platforms
- **Netlify**: Use the Netlify CLI or GitHub integration
- **Railway**: Deploy directly from GitHub
- **Docker**: Use the provided Dockerfile (if created)

For more deployment options, see the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
