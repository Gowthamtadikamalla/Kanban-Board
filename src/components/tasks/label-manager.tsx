'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tag, Plus, Trash2, Palette } from 'lucide-react';
import type { Label } from '@/lib/types';
import { cn } from '@/lib/utils';

const LABEL_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#64748b',
];

interface LabelManagerProps {
  open: boolean;
  onClose: () => void;
  labels: Label[];
  onCreate: (name: string, color: string) => Promise<Label | null>;
  onDelete: (id: string) => Promise<boolean>;
}

export function LabelManager({ open, onClose, labels, onCreate, onDelete }: LabelManagerProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(LABEL_COLORS[0]);
  const [adding, setAdding] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setAdding(true);
    await onCreate(name.trim(), color);
    setName('');
    setColor(LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)]);
    setAdding(false);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden bg-white border-slate-200">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-500" />
            Manage Labels
          </DialogTitle>
          <p className="text-xs text-slate-500 mt-1">Create labels to categorize your tasks.</p>
        </DialogHeader>

        <div className="px-6 pb-6 pt-4 space-y-4">
          {/* Create Label */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Label name (e.g. Bug, Feature)..."
                className="flex-1 h-9 border-slate-200 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              />
              <Button
                onClick={handleCreate}
                disabled={!name.trim() || adding}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white h-9 px-3"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {/* Color Picker */}
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {LABEL_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={cn(
                    'w-6 h-6 rounded-full transition-all',
                    color === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : 'hover:scale-110'
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Labels List */}
          <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
            {labels.length === 0 ? (
              <div className="text-center py-8">
                <Tag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No labels yet</p>
              </div>
            ) : (
              labels.map((label) => (
                <div
                  key={label.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                    <span className="text-sm font-medium text-slate-700">{label.name}</span>
                  </div>
                  <button
                    onClick={() => onDelete(label.id)}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
