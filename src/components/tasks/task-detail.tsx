'use client';

import React, { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Flag,
  Calendar,
  User,
  Tag,
  Clock,
  Trash2,
  MessageSquare,
  Activity,
  Send,
  Edit3,
  CheckCircle2,
  ArrowRight,
  Plus,
  X,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useComments } from '@/lib/hooks/use-comments';
import { useActivity } from '@/lib/hooks/use-activity';
import type { Task, TaskStatus, TaskPriority, TeamMember, Label, ActivityLog } from '@/lib/types';
import { TASK_STATUSES, TASK_PRIORITIES, STATUS_CONFIG } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TaskDetailProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<boolean>;
  onDelete: (taskId: string) => Promise<boolean>;
  onSetLabels: (taskId: string, labelIds: string[]) => Promise<boolean>;
  members: TeamMember[];
  labels: Label[];
  taskLabels: Label[];
}

function getActivityDescription(activity: ActivityLog): string {
  const meta = activity.meta || {};
  switch (activity.action) {
    case 'created':
      return `Created this task`;
    case 'status_changed': {
      const from = STATUS_CONFIG[meta.from as TaskStatus]?.label || meta.from;
      const to = STATUS_CONFIG[meta.to as TaskStatus]?.label || meta.to;
      return `Moved from ${from} → ${to}`;
    }
    case 'edited':
      return 'Updated task details';
    case 'commented':
      return `Added a comment`;
    case 'labels_changed':
      return 'Updated labels';
    default:
      return activity.action;
  }
}

function getActivityIcon(action: string) {
  switch (action) {
    case 'created':
      return Plus;
    case 'status_changed':
      return ArrowRight;
    case 'edited':
      return Edit3;
    case 'commented':
      return MessageSquare;
    case 'labels_changed':
      return Tag;
    default:
      return Activity;
  }
}

export function TaskDetail({
  open,
  onClose,
  task,
  onUpdate,
  onDelete,
  onSetLabels,
  members,
  labels,
  taskLabels,
}: TaskDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState<'comments' | 'activity'>('comments');
  const [deleting, setDeleting] = useState(false);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [showLabelSelector, setShowLabelSelector] = useState(false);

  const { comments, loading: commentsLoading, addComment } = useComments(task?.id || null);
  const { activities, loading: activitiesLoading, refetch: refetchActivities } = useActivity(task?.id || null);

  const taskLabelsKey = JSON.stringify(taskLabels.map((l) => l.id).sort());

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setSelectedLabels(taskLabels.map((l) => l.id));
      setIsEditing(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id, taskLabelsKey]);

  if (!task) return null;

  const handleSave = async () => {
    if (!title.trim()) return;
    const success = await onUpdate(task.id, {
      title: title.trim(),
      description: description.trim() || null,
    });
    if (success) {
      setIsEditing(false);
      refetchActivities();
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    await onUpdate(task.id, { status: newStatus });
    refetchActivities();
  };

  const handlePriorityChange = async (newPriority: TaskPriority) => {
    await onUpdate(task.id, { priority: newPriority });
    refetchActivities();
  };

  const handleAssigneeChange = async (assigneeId: string) => {
    await onUpdate(task.id, { assignee_id: assigneeId === 'none' ? null : assigneeId });
    refetchActivities();
  };

  const handleDueDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await onUpdate(task.id, { due_date: e.target.value || null });
    refetchActivities();
  };

  const handleDelete = async () => {
    setDeleting(true);
    const success = await onDelete(task.id);
    if (success) onClose();
    setDeleting(false);
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    await addComment(commentText.trim());
    setCommentText('');
    refetchActivities();
  };

  const handleToggleLabel = async (labelId: string) => {
    const newLabels = selectedLabels.includes(labelId)
      ? selectedLabels.filter((l) => l !== labelId)
      : [...selectedLabels, labelId];
    setSelectedLabels(newLabels);
    await onSetLabels(task.id, newLabels);
    refetchActivities();
  };


  return (
    <Sheet open={open} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-[580px] p-0 overflow-hidden bg-white border-l border-slate-200">
        <div className="flex flex-col h-full">
          {/* Header */}
          <SheetHeader className="px-6 pt-6 pb-4 border-b border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                {isEditing ? (
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-lg font-semibold border-slate-200"
                    autoFocus
                  />
                ) : (
                  <SheetTitle
                    className="text-lg font-semibold text-slate-800 cursor-pointer hover:text-slate-600 transition-colors"
                    onClick={() => setIsEditing(true)}
                  >
                    {task.title}
                  </SheetTitle>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  Created {formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {isEditing ? (
                  <>
                    <Button size="sm" onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 text-xs">
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { setIsEditing(false); setTitle(task.title); setDescription(task.description || ''); }} className="h-8 text-xs">
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)} className="h-8 text-xs text-slate-500">
                      <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="h-8 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1">
            <div className="px-6 py-5 space-y-6">
              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">
                  Description
                </label>
                {isEditing ? (
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a description..."
                    rows={4}
                    className="border-slate-200 resize-none"
                  />
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {task.description || (
                      <span className="text-slate-400 italic cursor-pointer hover:text-slate-500" onClick={() => setIsEditing(true)}>
                        Click to add description...
                      </span>
                    )}
                  </p>
                )}
              </div>

              <Separator className="bg-slate-100" />

              {/* Properties Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3" /> Status
                  </label>
                  <Select value={task.status} onValueChange={(v) => handleStatusChange(v as TaskStatus)}>
                    <SelectTrigger className="h-9 border-slate-200 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_CONFIG[s.value].color }} />
                            {s.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Flag className="w-3 h-3" /> Priority
                  </label>
                  <Select value={task.priority} onValueChange={(v) => handlePriorityChange(v as TaskPriority)}>
                    <SelectTrigger className="h-9 border-slate-200 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_PRIORITIES.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <span className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                            {p.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Due Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" /> Due Date
                  </label>
                  <Input
                    type="date"
                    value={task.due_date || ''}
                    onChange={handleDueDateChange}
                    className="h-9 border-slate-200 text-sm"
                  />
                </div>

                {/* Assignee */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3 h-3" /> Assignee
                  </label>
                  <Select value={task.assignee_id || 'none'} onValueChange={(v) => handleAssigneeChange(v ?? 'none')}>
                    <SelectTrigger className="h-9 border-slate-200 text-sm">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {members.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          <span className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full text-[8px] font-bold text-white flex items-center justify-center"
                              style={{ backgroundColor: m.color }}
                            >
                              {m.name[0]}
                            </span>
                            {m.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Labels */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Tag className="w-3 h-3" /> Labels
                  </label>
                  <button
                    onClick={() => setShowLabelSelector(!showLabelSelector)}
                    className="text-xs text-indigo-500 hover:text-indigo-600 font-medium"
                  >
                    {showLabelSelector ? 'Done' : '+ Add'}
                  </button>
                </div>
                {/* Selected labels */}
                <div className="flex flex-wrap gap-1.5">
                  {selectedLabels.length > 0 ? (
                    selectedLabels.map((labelId) => {
                      const label = labels.find((l) => l.id === labelId);
                      if (!label) return null;
                      return (
                        <span
                          key={label.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white"
                          style={{ backgroundColor: label.color }}
                        >
                          {label.name}
                          <button onClick={() => handleToggleLabel(label.id)} className="hover:opacity-70">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs text-slate-400 italic">No labels</span>
                  )}
                </div>
                {/* Label selector */}
                {showLabelSelector && labels.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-lg border border-slate-200">
                    {labels.map((label) => (
                      <button
                        key={label.id}
                        onClick={() => handleToggleLabel(label.id)}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-xs font-medium transition-all border',
                          selectedLabels.includes(label.id)
                            ? 'text-white border-transparent'
                            : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-100'
                        )}
                        style={selectedLabels.includes(label.id) ? { backgroundColor: label.color } : undefined}
                      >
                        {label.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Separator className="bg-slate-100" />

              {/* Tabs: Comments & Activity */}
              <div>
                <div className="flex items-center gap-1 mb-4">
                  <button
                    onClick={() => setActiveTab('comments')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                      activeTab === 'comments'
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                    )}
                  >
                    <MessageSquare className="w-3.5 h-3.5 inline mr-1.5" />
                    Comments ({comments.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('activity')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                      activeTab === 'activity'
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                    )}
                  >
                    <Activity className="w-3.5 h-3.5 inline mr-1.5" />
                    Activity ({activities.length})
                  </button>
                </div>

                {activeTab === 'comments' ? (
                  <div className="space-y-3">
                    {/* Comment Input */}
                    <div className="flex gap-2">
                      <Textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a comment..."
                        rows={2}
                        className="flex-1 border-slate-200 resize-none text-sm"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                            handleAddComment();
                          }
                        }}
                      />
                      <Button
                        onClick={handleAddComment}
                        disabled={!commentText.trim()}
                        size="sm"
                        className="self-end bg-indigo-600 hover:bg-indigo-700 text-white h-9 w-9 p-0"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Comments List */}
                    {commentsLoading ? (
                      <div className="space-y-3">
                        {[1, 2].map((i) => (
                          <Skeleton key={i} className="h-16 w-full rounded-lg" />
                        ))}
                      </div>
                    ) : comments.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">No comments yet</p>
                      </div>
                    ) : (
                      comments.map((comment) => (
                        <div key={comment.id} className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Guest</span>
                            <span className="text-[10px] text-slate-400">
                              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{comment.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activitiesLoading ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-8 w-full rounded" />
                        ))}
                      </div>
                    ) : activities.length === 0 ? (
                      <div className="text-center py-8">
                        <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">No activity yet</p>
                      </div>
                    ) : (
                      activities.map((activity) => {
                        const Icon = getActivityIcon(activity.action);
                        return (
                          <div key={activity.id} className="flex items-start gap-2.5 py-2">
                            <div className="mt-0.5 w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Icon className="w-3 h-3 text-slate-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-600">
                                {getActivityDescription(activity)}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
