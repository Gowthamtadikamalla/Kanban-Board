'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import type { Task, TaskStatus, BoardFilters } from '@/lib/types';

export function useTasks(filters: BoardFilters) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!user) return;

    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('position', { ascending: true })
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setTasks(data || []);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter((task) => {
    if (filters.search && !task.title.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.assignee !== 'all' && task.assignee_id !== filters.assignee) {
      return false;
    }
    return true;
  });

  const createTask = async (taskData: Partial<Task>) => {
    if (!user) return null;

    try {
      // Get max position for the status column
      const existingInColumn = tasks.filter((t) => t.status === (taskData.status || 'todo'));
      const maxPosition = existingInColumn.length > 0
        ? Math.max(...existingInColumn.map((t) => t.position))
        : -1;

      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          title: taskData.title!,
          description: taskData.description || null,
          status: taskData.status || 'todo',
          priority: taskData.priority || 'normal',
          due_date: taskData.due_date || null,
          assignee_id: taskData.assignee_id || null,
          position: maxPosition + 1,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Log activity
      if (data) {
        await logActivity(data.id, 'created', { title: data.title });
        setTasks((prev) => [...prev, data]);
      }

      return data;
    } catch (err) {
      console.error('Error creating task:', err);
      setError('Failed to create task.');
      return null;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!user) return false;

    // Find the old task for activity logging
    const oldTask = tasks.find((t) => t.id === taskId);

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    );

    try {
      const { error: updateError } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      // Log activity for status changes
      if (oldTask && updates.status && updates.status !== oldTask.status) {
        await logActivity(taskId, 'status_changed', {
          from: oldTask.status,
          to: updates.status,
        });
      }

      // Log activity for other changes
      if (oldTask) {
        const changes: Record<string, unknown> = {};
        if (updates.title && updates.title !== oldTask.title) changes.title = { from: oldTask.title, to: updates.title };
        if (updates.priority && updates.priority !== oldTask.priority) changes.priority = { from: oldTask.priority, to: updates.priority };
        if (updates.assignee_id !== undefined && updates.assignee_id !== oldTask.assignee_id) changes.assignee = true;
        if (updates.description !== undefined && updates.description !== oldTask.description) changes.description = true;

        if (Object.keys(changes).length > 0 && !updates.status) {
          await logActivity(taskId, 'edited', changes);
        }
      }

      return true;
    } catch (err) {
      console.error('Error updating task:', err);
      // Revert optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? oldTask! : t))
      );
      setError('Failed to update task.');
      return false;
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return false;

    const oldTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;
      return true;
    } catch (err) {
      console.error('Error deleting task:', err);
      setTasks(oldTasks);
      setError('Failed to delete task.');
      return false;
    }
  };

  const moveTask = async (taskId: string, newStatus: TaskStatus, newPosition: number) => {
    if (!user) return false;

    const oldTask = tasks.find((t) => t.id === taskId);
    if (!oldTask) return false;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: newStatus, position: newPosition } : t
      )
    );

    try {
      const { error: updateError } = await supabase
        .from('tasks')
        .update({ status: newStatus, position: newPosition })
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      // Log status change
      if (oldTask.status !== newStatus) {
        await logActivity(taskId, 'status_changed', {
          from: oldTask.status,
          to: newStatus,
        });
      }

      return true;
    } catch (err) {
      console.error('Error moving task:', err);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? oldTask : t
        )
      );
      setError('Failed to move task.');
      return false;
    }
  };

  const logActivity = async (taskId: string, action: string, meta: Record<string, unknown>) => {
    if (!user) return;
    try {
      await supabase.from('activity_logs').insert({
        task_id: taskId,
        user_id: user.id,
        action,
        meta,
      });
    } catch (err) {
      console.error('Error logging activity:', err);
    }
  };

  const getTasksByStatus = (status: TaskStatus): Task[] => {
    return filteredTasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.position - b.position);
  };

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    getTasksByStatus,
    refetch: fetchTasks,
    setError,
  };
}
