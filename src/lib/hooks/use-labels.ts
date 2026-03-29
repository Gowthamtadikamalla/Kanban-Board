'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import type { Label } from '@/lib/types';

export function useLabels() {
  const { user } = useAuth();
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLabels = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('labels')
        .select('*')
        .eq('user_id', user.id)
        .order('name', { ascending: true });

      if (error) throw error;
      setLabels(data || []);
    } catch (err) {
      console.error('Error fetching labels:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLabels();
  }, [fetchLabels]);

  const createLabel = async (name: string, color: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('labels')
        .insert({ user_id: user.id, name, color })
        .select()
        .single();

      if (error) throw error;
      setLabels((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      return data;
    } catch (err) {
      console.error('Error creating label:', err);
      return null;
    }
  };

  const deleteLabel = async (labelId: string) => {
    try {
      const { error } = await supabase
        .from('labels')
        .delete()
        .eq('id', labelId);

      if (error) throw error;
      setLabels((prev) => prev.filter((l) => l.id !== labelId));
      return true;
    } catch (err) {
      console.error('Error deleting label:', err);
      return false;
    }
  };

  const getTaskLabels = async (taskId: string): Promise<Label[]> => {
    try {
      const { data, error } = await supabase
        .from('task_labels')
        .select('label_id')
        .eq('task_id', taskId);

      if (error) throw error;

      const labelIds = (data || []).map((tl) => tl.label_id);
      return labels.filter((l) => labelIds.includes(l.id));
    } catch (err) {
      console.error('Error fetching task labels:', err);
      return [];
    }
  };

  const setTaskLabels = async (taskId: string, labelIds: string[]) => {
    if (!user) return false;

    try {
      // Remove existing labels
      await supabase
        .from('task_labels')
        .delete()
        .eq('task_id', taskId);

      // Insert new labels
      if (labelIds.length > 0) {
        const { error } = await supabase
          .from('task_labels')
          .insert(labelIds.map((labelId) => ({ task_id: taskId, label_id: labelId })));

        if (error) throw error;
      }

      // Log activity
      await supabase.from('activity_logs').insert({
        task_id: taskId,
        user_id: user.id,
        action: 'labels_changed',
        meta: { labelIds },
      });

      return true;
    } catch (err) {
      console.error('Error setting task labels:', err);
      return false;
    }
  };

  return { labels, loading, createLabel, deleteLabel, getTaskLabels, setTaskLabels, refetch: fetchLabels };
}
