import { NextRequest, NextResponse } from 'next/server';
import {
  getTasksByContactId,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  simulateFailure,
} from '@/lib/data-store';
import { z } from 'zod';

const createTaskSchema = z.object({
  contactId: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string(),
  completed: z.boolean().optional().default(false),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.string().optional(),
  completed: z.boolean().optional(),
});

// GET /api/tasks?contactId=xxx
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const contactId = searchParams.get('contactId');
    const simulateError = searchParams.get('simulateError') === 'true';

    if (!contactId) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'contactId is required', statusCode: 400 },
        { status: 400 }
      );
    }

    // Simulate API failure for testing
    if (simulateError && simulateFailure(0.3)) {
      return NextResponse.json(
        { error: 'Server Error', message: 'Failed to fetch tasks', statusCode: 500 },
        { status: 500 }
      );
    }

    const tasks = await getTasksByContactId(contactId);
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}

// POST /api/tasks
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const simulateError = request.nextUrl.searchParams.get('simulateError') === 'true';

    // Simulate API failure for testing
    if (simulateError && simulateFailure(0.3)) {
      return NextResponse.json(
        { error: 'Server Error', message: 'Failed to create task', statusCode: 500 },
        { status: 500 }
      );
    }

    const validatedData = createTaskSchema.parse(body);
    const newTask = await createTask(validatedData);

    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation Error', message: error.issues[0].message, statusCode: 400 },
        { status: 400 }
      );
    }

    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}

// PATCH /api/tasks?id=xxx
export async function PATCH(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const action = searchParams.get('action');
    const simulateError = searchParams.get('simulateError') === 'true';

    if (!id) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'id is required', statusCode: 400 },
        { status: 400 }
      );
    }

    // Simulate API failure for testing
    if (simulateError && simulateFailure(0.3)) {
      return NextResponse.json(
        { error: 'Server Error', message: 'Failed to update task', statusCode: 500 },
        { status: 500 }
      );
    }

    // Toggle completion
    if (action === 'toggle') {
      const updatedTask = await toggleTaskCompletion(id);
      if (!updatedTask) {
        return NextResponse.json(
          { error: 'Not Found', message: 'Task not found', statusCode: 404 },
          { status: 404 }
        );
      }
      return NextResponse.json(updatedTask);
    }

    // Regular update
    const body = await request.json();
    const validatedData = updateTaskSchema.parse(body);
    const updatedTask = await updateTask(id, validatedData);

    if (!updatedTask) {
      return NextResponse.json(
        { error: 'Not Found', message: 'Task not found', statusCode: 404 },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTask);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation Error', message: error.issues[0].message, statusCode: 400 },
        { status: 400 }
      );
    }

    console.error('Error updating task:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks?id=xxx
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const simulateError = searchParams.get('simulateError') === 'true';

    if (!id) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'id is required', statusCode: 400 },
        { status: 400 }
      );
    }

    // Simulate API failure for testing
    if (simulateError && simulateFailure(0.3)) {
      return NextResponse.json(
        { error: 'Server Error', message: 'Failed to delete task', statusCode: 500 },
        { status: 500 }
      );
    }

    const deleted = await deleteTask(id);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Not Found', message: 'Task not found', statusCode: 404 },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}
