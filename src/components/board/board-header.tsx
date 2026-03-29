'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  Users,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import type { BoardFilters, TaskPriority, TeamMember, Label } from '@/lib/types';
import { TASK_PRIORITIES } from '@/lib/types';
import { cn } from '@/lib/utils';

interface BoardHeaderProps {
  filters: BoardFilters;
  onFiltersChange: (filters: BoardFilters) => void;
  members: TeamMember[];
  labels: Label[];
  stats: {
    total: number;
    completed: number;
    overdue: number;
  };
  onAddTask: () => void;
  onManageTeam: () => void;
  onManageLabels: () => void;
}

export function BoardHeader({
  filters,
  onFiltersChange,
  members,
  labels,
  stats,
  onAddTask,
  onManageTeam,
  onManageLabels,
}: BoardHeaderProps) {
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters =
    filters.search || filters.priority !== 'all' || filters.assignee !== 'all' || filters.label !== 'all';

  const clearFilters = () => {
    onFiltersChange({ search: '', priority: 'all', assignee: 'all', label: 'all' });
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Left: App Title & Guest Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">TaskFlow</h1>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Kanban Board</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Guest Session
          </span>
        </div>

        {/* Right: Stats & Actions */}
        <div className="flex items-center gap-3">
          {/* Stats */}
          <div className="hidden sm:flex items-center gap-4 mr-2">
            <div className="flex items-center gap-1.5 text-xs">
              <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-slate-700">{stats.total}</span>
              <span className="text-slate-400">total</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-semibold text-emerald-600">{stats.completed}</span>
              <span className="text-slate-400">done</span>
            </div>
            {stats.overdue > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                <span className="font-semibold text-red-600">{stats.overdue}</span>
                <span className="text-slate-400">overdue</span>
              </div>
            )}
          </div>

          {/* Team Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onManageTeam}
            className="h-9 text-xs font-medium border-slate-200 text-slate-600 hover:text-slate-800"
          >
            <Users className="w-3.5 h-3.5 mr-1.5" />
            Team
          </Button>

          {/* Labels Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onManageLabels}
            className="h-9 text-xs font-medium border-slate-200 text-slate-600 hover:text-slate-800"
          >
            <Tag className="w-3.5 h-3.5 mr-1.5" />
            Labels
          </Button>

          {/* New Task */}
          <Button
            onClick={onAddTask}
            className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-200 transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Task
          </Button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Search tasks..."
            className="pl-9 h-9 border-slate-200 bg-white text-sm"
          />
          {filters.search && (
            <button
              onClick={() => onFiltersChange({ ...filters, search: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'h-9 text-xs font-medium border-slate-200',
            hasActiveFilters ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'text-slate-600'
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
          Filters
          {hasActiveFilters && (
            <span className="ml-1.5 w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center">
              !
            </span>
          )}
        </Button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9 text-xs text-slate-500 hover:text-slate-700"
          >
            <X className="w-3 h-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Filter Dropdowns (collapsible) */}
      {showFilters && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 flex-wrap animate-in slide-in-from-top-2 duration-200">
          {/* Priority Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Priority</label>
            <Select value={filters.priority} onValueChange={(v) => onFiltersChange({ ...filters, priority: v as TaskPriority | 'all' })}>
              <SelectTrigger className="h-8 w-32 text-xs border-slate-200 bg-white">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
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

          {/* Assignee Filter */}
          {members.length > 0 && (
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Assignee</label>
              <Select value={filters.assignee} onValueChange={(v) => onFiltersChange({ ...filters, assignee: v ?? 'all' })}>
                <SelectTrigger className="h-8 w-40 text-xs border-slate-200 bg-white">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: m.color }} />
                        {m.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Label Filter */}
          {labels.length > 0 && (
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Label</label>
              <Select value={filters.label} onValueChange={(v) => onFiltersChange({ ...filters, label: v ?? 'all' })}>
                <SelectTrigger className="h-8 w-36 text-xs border-slate-200 bg-white">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Labels</SelectItem>
                  {labels.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                        {l.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
