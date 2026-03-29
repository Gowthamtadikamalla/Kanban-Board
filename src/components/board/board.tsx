'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Column } from './column';
import { BoardHeader } from './board-header';
import { TaskCard } from './task-card';
import { TaskForm } from '../tasks/task-form';
import { TaskDetail } from '../tasks/task-detail';
import { TeamManager } from '../team/team-manager';
import { LabelManager } from '../tasks/label-manager';
import { useAuth } from '@/components/providers/auth-provider';
import { useTasks } from '@/lib/hooks/use-tasks';
import { useLabels } from '@/lib/hooks/use-labels';
import { useTeam } from '@/lib/hooks/use-team';
import { supabase } from '@/lib/supabase/client';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isPast, isToday } from 'date-fns';
import type {
  Task,
  TaskStatus,
  BoardFilters,
  Label,
} from '@/lib/types';
import { DEFAULT_FILTERS, TASK_STATUSES } from '@/lib/types';

export function Board() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const [filters, setFilters] = useState<BoardFilters>(DEFAULT_FILTERS);

  const {
    tasks,
    allTasks,
    loading: tasksLoading,
    error: tasksError,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    getTasksByStatus,
    refetch,
    setError,
  } = useTasks(filters);

  const {
    labels,
    loading: labelsLoading,
    createLabel,
    deleteLabel,
    getTaskLabels,
    setTaskLabels,
  } = useLabels();

  const {
    members,
    loading: teamLoading,
    addMember,
    removeMember,
  } = useTeam();

  // UI State
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createFormStatus, setCreateFormStatus] = useState<TaskStatus>('todo');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [showTeamManager, setShowTeamManager] = useState(false);
  const [showLabelManager, setShowLabelManager] = useState(false);

  // Task labels cache
  const [taskLabelsMap, setTaskLabelsMap] = useState<Record<string, Label[]>>({});
  const [commentCountMap, setCommentCountMap] = useState<Record<string, number>>({});

  // Load task labels and comment counts
  useEffect(() => {
    if (!user || allTasks.length === 0) return;

    const loadTaskMeta = async () => {
      // Load labels for all tasks
      const { data: taskLabelData } = await supabase
        .from('task_labels')
        .select('task_id, label_id')
        .in('task_id', allTasks.map((t) => t.id));

      if (taskLabelData) {
        const map: Record<string, Label[]> = {};
        taskLabelData.forEach((tl) => {
          if (!map[tl.task_id]) map[tl.task_id] = [];
          const label = labels.find((l) => l.id === tl.label_id);
          if (label) map[tl.task_id].push(label);
        });
        setTaskLabelsMap(map);
      }

      // Load comment counts
      const { data: commentData } = await supabase
        .from('comments')
        .select('task_id')
        .in('task_id', allTasks.map((t) => t.id));

      if (commentData) {
        const counts: Record<string, number> = {};
        commentData.forEach((c) => {
          counts[c.task_id] = (counts[c.task_id] || 0) + 1;
        });
        setCommentCountMap(counts);
      }
    };

    loadTaskMeta();
  }, [user, allTasks, labels]);

  // Filter tasks by label
  const filterByLabel = useCallback(
    (tasksToFilter: Task[]) => {
      if (filters.label === 'all') return tasksToFilter;
      return tasksToFilter.filter((t) => {
        const tLabels = taskLabelsMap[t.id] || [];
        return tLabels.some((l) => l.id === filters.label);
      });
    },
    [filters.label, taskLabelsMap]
  );

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = allTasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const overData = over.data?.current;

    let newStatus: TaskStatus | undefined;

    if (overData?.type === 'column') {
      newStatus = overData.status;
    } else if (overData?.type === 'task') {
      newStatus = overData.task.status;
    } else if (typeof over.id === 'string' && over.id.startsWith('column-')) {
      newStatus = over.id.replace('column-', '') as TaskStatus;
    }

    if (!newStatus) return;

    const tasksInColumn = getTasksByStatus(newStatus);
    const newPosition = tasksInColumn.length;

    moveTask(taskId, newStatus, newPosition);
  };

  // Calculate stats
  const stats = {
    total: allTasks.length,
    completed: allTasks.filter((t) => t.status === 'done').length,
    overdue: allTasks.filter((t) => {
      if (!t.due_date || t.status === 'done') return false;
      const date = new Date(t.due_date + 'T00:00:00');
      return isPast(date) && !isToday(date);
    }).length,
  };

  const handleAddTask = (status?: TaskStatus) => {
    setCreateFormStatus(status || 'todo');
    setShowCreateForm(true);
  };

  const handleCreateTask = async (taskData: Partial<Task>, labelIds: string[]) => {
    const newTask = await createTask(taskData);
    if (newTask && labelIds.length > 0) {
      await setTaskLabels(newTask.id, labelIds);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setShowTaskDetail(true);
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    const success = await updateTask(taskId, updates);
    if (success) {
      // Update selectedTask in state
      setSelectedTask((prev) => prev ? { ...prev, ...updates } : null);
    }
    return success;
  };

  const handleDeleteTask = async (taskId: string) => {
    const success = await deleteTask(taskId);
    if (success) {
      setShowTaskDetail(false);
      setSelectedTask(null);
    }
    return success;
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto shadow-lg shadow-indigo-200 animate-pulse">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Setting up TaskFlow</p>
            <p className="text-xs text-slate-400 mt-1">Creating your guest session...</p>
          </div>
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500 mx-auto" />
        </div>
      </div>
    );
  }

  // Auth error state
  if (authError) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Authentication Error</p>
            <p className="text-xs text-slate-500 mt-1">{authError}</p>
          </div>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <BoardHeader
          filters={filters}
          onFiltersChange={setFilters}
          members={members}
          labels={labels}
          stats={stats}
          onAddTask={() => handleAddTask()}
          onManageTeam={() => setShowTeamManager(true)}
          onManageLabels={() => setShowLabelManager(true)}
        />

        {/* Error Banner */}
        {tasksError && (
          <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600 flex-1">{tasksError}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setError(null); refetch(); }}
              className="text-red-600 hover:bg-red-100 h-7 text-xs"
            >
              <RefreshCw className="w-3 h-3 mr-1" /> Retry
            </Button>
          </div>
        )}

        {/* Board */}
        <div className="mt-6">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-5 overflow-x-auto pb-6 snap-x snap-mandatory">
              {TASK_STATUSES.map((statusConfig) => {
                const columnTasks = filterByLabel(getTasksByStatus(statusConfig.value));
                return (
                  <Column
                    key={statusConfig.value}
                    status={statusConfig.value}
                    tasks={columnTasks}
                    labels={labels}
                    members={members}
                    taskLabelsMap={taskLabelsMap}
                    commentCountMap={commentCountMap}
                    isLoading={tasksLoading}
                    onTaskClick={handleTaskClick}
                    onAddTask={handleAddTask}
                  />
                );
              })}
            </div>

            <DragOverlay>
              {activeTask ? (
                <div className="rotate-3 scale-105">
                  <TaskCard
                    task={activeTask}
                    labels={taskLabelsMap[activeTask.id] || []}
                    assignee={members.find((m) => m.id === activeTask.assignee_id) || null}
                    commentCount={commentCountMap[activeTask.id] || 0}
                    onClick={() => {}}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Create Task Form */}
      <TaskForm
        open={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSubmit={handleCreateTask}
        initialStatus={createFormStatus}
        members={members}
        labels={labels}
      />

      {/* Task Detail Drawer */}
      <TaskDetail
        open={showTaskDetail}
        onClose={() => { setShowTaskDetail(false); setSelectedTask(null); }}
        task={selectedTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
        onSetLabels={setTaskLabels}
        members={members}
        labels={labels}
        taskLabels={taskLabelsMap[selectedTask?.id || ''] || []}
      />

      {/* Team Manager */}
      <TeamManager
        open={showTeamManager}
        onClose={() => setShowTeamManager(false)}
        members={members}
        onAdd={addMember}
        onRemove={removeMember}
      />

      {/* Label Manager */}
      <LabelManager
        open={showLabelManager}
        onClose={() => setShowLabelManager(false)}
        labels={labels}
        onCreate={createLabel}
        onDelete={deleteLabel}
      />
    </div>
  );
}
