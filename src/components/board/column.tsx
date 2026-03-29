'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Inbox } from 'lucide-react';
import { TaskCard } from './task-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Task, TaskStatus, Label, TeamMember } from '@/lib/types';
import { STATUS_CONFIG } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ColumnProps {
  status: TaskStatus;
  tasks: Task[];
  labels: Label[];
  members: TeamMember[];
  taskLabelsMap: Record<string, Label[]>;
  commentCountMap: Record<string, number>;
  isLoading: boolean;
  onTaskClick: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
}

export function Column({
  status,
  tasks,
  labels,
  members,
  taskLabelsMap,
  commentCountMap,
  isLoading,
  onTaskClick,
  onAddTask,
}: ColumnProps) {
  const config = STATUS_CONFIG[status];

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { type: 'column', status },
  });

  return (
    <div className="flex flex-col min-w-[300px] max-w-[340px] w-full">
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: config.color }}
          />
          <h3 className="text-sm font-semibold text-slate-700 tracking-tight">
            {config.label}
          </h3>
          <span className="flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className={cn(
            'p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100',
            'transition-colors duration-150'
          )}
          title={`Add task to ${config.label}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Drop Zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-xl p-2 space-y-2.5 min-h-[200px] transition-colors duration-200',
          'bg-slate-50/50 border-2 border-dashed',
          isOver
            ? 'border-indigo-300 bg-indigo-50/30'
            : 'border-transparent'
        )}
      >
        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-28 w-full rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
              <Inbox className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-xs font-medium text-slate-400 text-center">
              No tasks yet
            </p>
            <button
              onClick={() => onAddTask(status)}
              className="mt-2 text-xs font-medium text-indigo-500 hover:text-indigo-600 transition-colors"
            >
              + Add a task
            </button>
          </div>
        ) : (
          <SortableContext
            items={tasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                labels={taskLabelsMap[task.id] || []}
                assignee={members.find((m) => m.id === task.assignee_id) || null}
                commentCount={commentCountMap[task.id] || 0}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
        )}
      </div>
    </div>
  );
}
