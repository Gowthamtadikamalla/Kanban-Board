'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, isPast, isToday, addDays, isBefore } from 'date-fns';
import {
  GripVertical,
  Calendar,
  MessageSquare,
  AlertCircle,
  Clock,
  CheckCircle2,
  Flag,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Task, Label, TeamMember } from '@/lib/types';
import { TASK_PRIORITIES } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  labels: Label[];
  assignee?: TeamMember | null;
  commentCount?: number;
  onClick: () => void;
}

function getPriorityConfig(priority: string) {
  switch (priority) {
    case 'high':
      return { icon: Flag, className: 'text-red-500 bg-red-50 border-red-200', label: 'High' };
    case 'low':
      return { icon: Flag, className: 'text-emerald-500 bg-emerald-50 border-emerald-200', label: 'Low' };
    default:
      return { icon: Flag, className: 'text-blue-500 bg-blue-50 border-blue-200', label: 'Normal' };
  }
}

function getDueDateStatus(dueDate: string | null) {
  if (!dueDate) return null;

  const date = new Date(dueDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isPast(date) && !isToday(date)) {
    return { label: 'Overdue', className: 'text-red-600 bg-red-50 border-red-200', icon: AlertCircle };
  }
  if (isToday(date)) {
    return { label: 'Due today', className: 'text-amber-600 bg-amber-50 border-amber-200', icon: Clock };
  }
  if (isBefore(date, addDays(today, 3))) {
    return { label: 'Due soon', className: 'text-amber-500 bg-amber-50 border-amber-200', icon: Clock };
  }
  return { label: format(date, 'MMM d'), className: 'text-slate-500 bg-slate-50 border-slate-200', icon: Calendar };
}

export function TaskCard({ task, labels, assignee, commentCount = 0, onClick }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { type: 'task', task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityConfig = getPriorityConfig(task.priority);
  const dueDateStatus = getDueDateStatus(task.due_date);
  const PriorityIcon = priorityConfig.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative bg-white rounded-xl border border-slate-200/80 p-3.5 cursor-pointer',
        'hover:border-slate-300 hover:shadow-md',
        'transition-all duration-200 ease-out',
        isDragging && 'opacity-50 shadow-xl rotate-2 scale-105 z-50 border-indigo-300'
      )}
      onClick={onClick}
    >
      {/* Drag Handle */}
      <button
        className={cn(
          'absolute top-3 right-2 p-1 rounded-md opacity-0 group-hover:opacity-100',
          'text-slate-400 hover:text-slate-600 hover:bg-slate-100',
          'transition-all duration-150 cursor-grab active:cursor-grabbing'
        )}
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Labels */}
      {labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {labels.map((label) => (
            <span
              key={label.id}
              className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider text-white"
              style={{ backgroundColor: label.color }}
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h4 className="text-sm font-semibold text-slate-800 leading-snug pr-6 mb-2">
        {task.title}
      </h4>

      {/* Description Preview */}
      {task.description && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-2.5 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Bottom Row: Meta badges */}
      <div className="flex items-center gap-1.5 flex-wrap mt-1">
        {/* Priority */}
        <span className={cn(
          'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium border',
          priorityConfig.className
        )}>
          <PriorityIcon className="w-2.5 h-2.5" />
          {priorityConfig.label}
        </span>

        {/* Due Date */}
        {dueDateStatus && (
          <span className={cn(
            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium border',
            dueDateStatus.className
          )}>
            <dueDateStatus.icon className="w-2.5 h-2.5" />
            {dueDateStatus.label}
          </span>
        )}

        {/* Comment Count */}
        {commentCount > 0 && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium text-slate-500 bg-slate-50 border border-slate-200">
            <MessageSquare className="w-2.5 h-2.5" />
            {commentCount}
          </span>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Assignee Avatar */}
        {assignee && (
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white"
            style={{ backgroundColor: assignee.color }}
            title={assignee.name}
          >
            {assignee.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
          </div>
        )}
      </div>
    </div>
  );
}
