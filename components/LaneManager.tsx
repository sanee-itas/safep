'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight, Pencil, Check, X, ChevronUp, ChevronDown } from 'lucide-react';
import { createClient } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/GlassCard';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

type LaneRow = Tables<'pickup_lanes'>;

interface LaneManagerProps {
  schoolId: string;
  readOnly?: boolean; // teachers: toggle only
}

export function LaneManager({ schoolId, readOnly = false }: LaneManagerProps) {
  const supabase = createClient();
  const [lanes, setLanes] = useState<LaneRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCapacity, setEditCapacity] = useState('');
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCapacity, setNewCapacity] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchLanes = async () => {
    const { data } = await supabase
      .from('pickup_lanes')
      .select('*')
      .eq('school_id', schoolId)
      .order('position');
    setLanes(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchLanes();
    const channel = supabase
      .channel(`lanes-${schoolId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pickup_lanes', filter: `school_id=eq.${schoolId}` },
        fetchLanes)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [schoolId]);

  const toggleActive = async (lane: LaneRow) => {
    await supabase.from('pickup_lanes').update({ is_active: !lane.is_active }).eq('id', lane.id);
    setLanes(prev => prev.map(l => l.id === lane.id ? { ...l, is_active: !l.is_active } : l));
  };

  const startEdit = (lane: LaneRow) => {
    setEditingId(lane.id);
    setEditName(lane.name);
    setEditDesc(lane.description ?? '');
    setEditCapacity(lane.capacity?.toString() ?? '');
  };

  const saveEdit = async () => {
    if (!editingId || !editName.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('pickup_lanes').update({
      name: editName.trim(),
      description: editDesc.trim() || null,
      capacity: editCapacity ? parseInt(editCapacity) : null,
    }).eq('id', editingId);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setEditingId(null);
    fetchLanes();
    toast.success('Lane updated');
  };

  const addLane = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('pickup_lanes').insert({
      school_id: schoolId,
      name: newName.trim(),
      description: newDesc.trim() || null,
      capacity: newCapacity ? parseInt(newCapacity) : null,
      position: lanes.length,
      is_active: true,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setAddingNew(false);
    setNewName(''); setNewDesc(''); setNewCapacity('');
    fetchLanes();
    toast.success('Lane added');
  };

  const deleteLane = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('pickup_lanes').delete().eq('id', deleteId);
    if (error) { toast.error(error.message); return; }
    setDeleteId(null);
    fetchLanes();
    toast.success('Lane removed');
  };

  const reorder = async (index: number, direction: 'up' | 'down') => {
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= lanes.length) return;
    const a = lanes[index];
    const b = lanes[swapIndex];
    await Promise.all([
      supabase.from('pickup_lanes').update({ position: b.position }).eq('id', a.id),
      supabase.from('pickup_lanes').update({ position: a.position }).eq('id', b.id),
    ]);
    fetchLanes();
  };

  if (loading) return <p className="text-muted-foreground text-sm py-4">Loading lanes...</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">Pickup Lanes</p>
        {!readOnly && (
          <button onClick={() => setAddingNew(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand text-foreground text-xs font-medium hover:bg-brand/80 transition-colors">
            <Plus size={14} /> Add Lane
          </button>
        )}
      </div>

      {lanes.length === 0 && !addingNew && (
        <GlassCard className="p-6 text-center">
          <p className="text-muted-foreground text-sm">No lanes configured yet.</p>
        </GlassCard>
      )}

      {lanes.map((lane, i) => (
        <GlassCard key={lane.id} className={`p-4 ${!lane.is_active ? 'opacity-50' : ''}`}>
          {editingId === lane.id ? (
            <div className="space-y-2">
              <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Lane name"
                className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              <input value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Description (optional)"
                className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              <input value={editCapacity} onChange={e => setEditCapacity(e.target.value)} placeholder="Capacity (optional)" type="number"
                className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              <div className="flex gap-2">
                <button onClick={saveEdit} disabled={saving || !editName.trim()}
                  className="flex-1 py-2 rounded-xl bg-brand text-foreground text-xs font-medium disabled:opacity-50">
                  <Check size={14} className="inline mr-1" />{saving ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => setEditingId(null)}
                  className="flex-1 py-2 rounded-xl border border-foreground/15 text-foreground/70 text-xs">
                  <X size={14} className="inline mr-1" />Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {!readOnly && (
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button onClick={() => reorder(i, 'up')} disabled={i === 0}
                    className="p-0.5 rounded text-muted-foreground hover:text-foreground disabled:opacity-20">
                    <ChevronUp size={14} />
                  </button>
                  <button onClick={() => reorder(i, 'down')} disabled={i === lanes.length - 1}
                    className="p-0.5 rounded text-muted-foreground hover:text-foreground disabled:opacity-20">
                    <ChevronDown size={14} />
                  </button>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-sm font-medium">{lane.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {lane.description && <p className="text-muted-foreground text-xs">{lane.description}</p>}
                  {lane.capacity && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-foreground/10 text-muted-foreground">
                      {lane.capacity} vehicles
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => toggleActive(lane)} className="text-foreground">
                  {lane.is_active
                    ? <ToggleRight size={26} className="text-brand" />
                    : <ToggleLeft size={26} className="text-foreground/30" />}
                </button>
                {!readOnly && (
                  <>
                    <button onClick={() => startEdit(lane)}
                      className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteId(lane.id)}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </GlassCard>
      ))}

      {/* Add new lane form */}
      {addingNew && (
        <GlassCard className="p-4 border border-brand/20 space-y-2">
          <p className="text-xs font-medium text-foreground mb-1">New Lane</p>
          <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Lane name *"
            className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" autoFocus />
          <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description (optional)"
            className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          <input value={newCapacity} onChange={e => setNewCapacity(e.target.value)} placeholder="Capacity (optional)" type="number"
            className="w-full h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          <div className="flex gap-2">
            <button onClick={addLane} disabled={saving || !newName.trim()}
              className="flex-1 py-2 rounded-xl bg-brand text-foreground text-xs font-medium disabled:opacity-50">
              {saving ? 'Adding...' : 'Add Lane'}
            </button>
            <button onClick={() => { setAddingNew(false); setNewName(''); setNewDesc(''); setNewCapacity(''); }}
              className="flex-1 py-2 rounded-xl border border-foreground/15 text-foreground/70 text-xs">
              Cancel
            </button>
          </div>
        </GlassCard>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-destructive/15 flex items-center justify-center mx-auto">
              <Trash2 size={22} className="text-destructive" />
            </div>
            <h3 className="font-semibold text-foreground">Delete Lane?</h3>
            <p className="text-muted-foreground text-sm">Existing pickup sessions linked to this lane will have their lane cleared.</p>
            <div className="flex gap-2">
              <button onClick={deleteLane} className="flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
