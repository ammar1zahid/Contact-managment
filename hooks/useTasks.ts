'use client';

import { useState, useCallback } from 'react';
import { Task, ApiError } from '@/types';

export function useTasks(contactId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [optimisticTasks, setOptimisticTasks] = useState<Task[]>([]);

  const fetchTasks = useCallback(
    async (simulateError = false) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          contactId,
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/tasks?${params.toString()}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        const result = await response.json();
        setTasks(result);
        setOptimisticTasks(result);
      } catch (err) {
        setError(err as ApiError || { error: 'Error', message: 'Failed to fetch tasks', statusCode: 500 });
      } finally {
        setLoading(false);
      }
    },
    [contactId]
  );

  const createTask = useCallback(
    async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>, simulateError = false) => {
      const tempId = `temp-${Date.now()}`;
      const optimisticTask: Task = {
        ...taskData,
        id: tempId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Optimistic update
      setOptimisticTasks((prev) => [...prev, optimisticTask]);

      try {
        const params = new URLSearchParams({
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        const newTask = await response.json();
        
        // Replace optimistic task with real one
        setTasks((prev) => [...prev, newTask]);
        setOptimisticTasks((prev) => prev.map((t) => (t.id === tempId ? newTask : t)));

        return newTask;
      } catch (err) {
        // Revert optimistic update
        setOptimisticTasks((prev) => prev.filter((t) => t.id !== tempId));
        throw err || { error: 'Error', message: 'Failed to create task', statusCode: 500 };
      }
    },
    []
  );

  const updateTask = useCallback(
    async (taskId: string, updates: Partial<Task>, simulateError = false) => {
      const previousTasks = [...optimisticTasks];
      
      // Optimistic update
      setOptimisticTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
      );

      try {
        const params = new URLSearchParams({
          id: taskId,
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        const updatedTask = await response.json();
        
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
        setOptimisticTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));

        return updatedTask;
      } catch (err) {
        // Revert optimistic update
        setOptimisticTasks(previousTasks);
        throw err || { error: 'Error', message: 'Failed to update task', statusCode: 500 };
      }
    },
    [optimisticTasks]
  );

  const toggleTask = useCallback(
    async (taskId: string, simulateError = false) => {
      const previousTasks = [...optimisticTasks];
      
      // Optimistic update
      setOptimisticTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
      );

      try {
        const params = new URLSearchParams({
          id: taskId,
          action: 'toggle',
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: 'PATCH',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        const updatedTask = await response.json();
        
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
        setOptimisticTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));

        return updatedTask;
      } catch (err) {
        // Revert optimistic update
        setOptimisticTasks(previousTasks);
        throw err || { error: 'Error', message: 'Failed to toggle task', statusCode: 500 };
      }
    },
    [optimisticTasks]
  );

  const deleteTask = useCallback(
    async (taskId: string, simulateError = false) => {
      const previousTasks = [...optimisticTasks];
      
      // Optimistic update
      setOptimisticTasks((prev) => prev.filter((t) => t.id !== taskId));

      try {
        const params = new URLSearchParams({
          id: taskId,
          simulateError: simulateError.toString(),
        });

        const response = await fetch(`/api/tasks?${params.toString()}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw errorData;
        }

        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      } catch (err) {
        // Revert optimistic update
        setOptimisticTasks(previousTasks);
        throw err || { error: 'Error', message: 'Failed to delete task', statusCode: 500 };
      }
    },
    [optimisticTasks]
  );

  const retry = useCallback(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks: optimisticTasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    retry,
  };
}
