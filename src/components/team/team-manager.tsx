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
import { Users, Plus, Trash2, UserCircle } from 'lucide-react';
import type { TeamMember } from '@/lib/types';

interface TeamManagerProps {
  open: boolean;
  onClose: () => void;
  members: TeamMember[];
  onAdd: (name: string) => Promise<TeamMember | null>;
  onRemove: (id: string) => Promise<boolean>;
}

export function TeamManager({ open, onClose, members, onAdd, onRemove }: TeamManagerProps) {
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) return;
    setAdding(true);
    await onAdd(name.trim());
    setName('');
    setAdding(false);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden bg-white border-slate-200">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            Team Members
          </DialogTitle>
          <p className="text-xs text-slate-500 mt-1">Add team members to assign tasks to them.</p>
        </DialogHeader>

        <div className="px-6 pb-6 pt-4 space-y-4">
          {/* Add Member */}
          <div className="flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Member name..."
              className="flex-1 h-9 border-slate-200 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <Button
              onClick={handleAdd}
              disabled={!name.trim() || adding}
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white h-9 px-3"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Members List */}
          <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
            {members.length === 0 ? (
              <div className="text-center py-8">
                <UserCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No team members yet</p>
              </div>
            ) : (
              members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: member.color }}
                    >
                      {member.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium text-slate-700">{member.name}</span>
                  </div>
                  <button
                    onClick={() => onRemove(member.id)}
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
