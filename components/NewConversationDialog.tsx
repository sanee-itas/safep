'use client';

import { useState, useEffect } from 'react';
import { X, Search, Megaphone, User, Users } from 'lucide-react';
import { getSchoolMembers, getSchoolIdForUser } from '@/lib/actions/get-school-members';
import { createClient } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (convId: string) => void;
  canBroadcast?: boolean;
  presetType?: 'direct' | 'broadcast' | 'announcement';
}

type ConvType = 'direct' | 'broadcast' | 'announcement';

export function NewConversationDialog({ open, onClose, onCreated, canBroadcast = false, presetType }: Props) {
  const supabase = createClient();
  const { user, role, schoolId: authSchoolId } = useAuth();
  const [resolvedSchoolId, setResolvedSchoolId] = useState<string | null>(authSchoolId);
  const [type, setType] = useState<ConvType>(presetType ?? 'direct');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<{ id: string; full_name: string | null; email: string | null; role: string }[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !user?.id) return;
    setSearch(''); setSelectedIds([]); setTitle('');
    setType(presetType ?? 'direct');

    const load = async () => {
      // Resolve schoolId — parents may have null schoolId in auth context
      let sid = authSchoolId;
      if (!sid) {
        sid = await getSchoolIdForUser(user.id);
        setResolvedSchoolId(sid);
      }
      if (!sid) return;
      const members = await getSchoolMembers(sid, user.id);
      setUsers(members);
      if (presetType === 'broadcast') {
        setSelectedIds(members.filter(u => u.role === 'parent').map(u => u.id));
      }
    };
    load();
  }, [open, authSchoolId, user?.id, presetType]);

  const filtered = users.filter(u => {
    // Broadcast: teacher → parents only; admin → parents + teachers
    if (type === 'broadcast') {
      if (role === 'teacher') return u.role === 'parent';
      if (role === 'admin') return u.role === 'parent' || u.role === 'teacher';
    }
    if (type === 'announcement') return u.role === 'parent' || u.role === 'teacher';
    // Direct: parents can only message teachers and admins
    if (role === 'parent') {
      if (u.role !== 'teacher' && u.role !== 'admin') return false;
    }
    const name = (u.full_name ?? u.email ?? '').toLowerCase();
    return !search || name.includes(search.toLowerCase());
  });

  const toggle = (id: string) => {
    if (type === 'direct') {
      setSelectedIds([id]); // direct = one person only
    } else {
      setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    }
  };

  const selectAll = () => setSelectedIds(filtered.map(u => u.id));

  const handleCreate = async () => {
    if (!user || selectedIds.length === 0) return;
    if ((type === 'broadcast' || type === 'announcement') && !title.trim()) {
      toast.error('Please enter a title for the broadcast'); return;
    }
    setLoading(true);
    try {
      // Check if direct conversation already exists
      if (type === 'direct') {
        const { data: existing } = await supabase
          .from('conversation_participants')
          .select('conversation_id')
          .eq('user_id', user.id);

        const myConvIds = (existing ?? []).map(p => p.conversation_id);

        if (myConvIds.length > 0) {
          const { data: otherParts } = await supabase
            .from('conversation_participants')
            .select('conversation_id')
            .eq('user_id', selectedIds[0])
            .in('conversation_id', myConvIds);

          if (otherParts?.length) {
            // Check it's a direct conv
            const { data: conv } = await supabase
              .from('conversations')
              .select('id, type')
              .eq('id', otherParts[0].conversation_id)
              .eq('type', 'direct')
              .maybeSingle();
            if (conv) { onCreated(conv.id); return; }
          }
        }
      }

      // Create conversation
      const { data: conv, error } = await supabase.from('conversations').insert({
        type,
        school_id: resolvedSchoolId,
        created_by: user.id,
        title: title.trim() || null,
      }).select().single();

      if (error || !conv) throw error;

      // Add participants (creator + selected)
      const allParticipants = [...new Set([user.id, ...selectedIds])];
      await supabase.from('conversation_participants').insert(
        allParticipants.map(uid => ({ conversation_id: conv.id, user_id: uid }))
      );

      onCreated(conv.id);
      toast.success(type === 'direct' ? 'Conversation started' : 'Broadcast created');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create conversation');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const typeOptions: { id: ConvType; label: string; icon: any; desc: string }[] = [
    { id: 'direct', label: 'Direct', icon: User, desc: 'One-on-one message' },
    ...(canBroadcast ? [
      { id: 'broadcast' as ConvType, label: 'Broadcast', icon: Megaphone, desc: 'Send to multiple, reactions only' },
      { id: 'announcement' as ConvType, label: 'Announcement', icon: Users, desc: 'School-wide announcement' },
    ] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold text-foreground">New Conversation</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><X size={18} /></button>
        </div>

        {/* Type selector */}
        {typeOptions.length > 1 && (
          <div className="flex gap-2 shrink-0">
            {typeOptions.map(t => (
              <button key={t.id} onClick={() => { setType(t.id); setSelectedIds([]); }}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors ${type === t.id ? 'bg-brand/15 border-brand/30 text-brand' : 'bg-foreground/5 border-foreground/10 text-muted-foreground hover:bg-foreground/10'}`}>
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Title for broadcast/announcement */}
        {(type === 'broadcast' || type === 'announcement') && (
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Broadcast title..."
            className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand shrink-0" />
        )}

        {/* Search */}
        {type === 'direct' && (
          <div className="relative shrink-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>
        )}

        {/* Select all for broadcast */}
        {type !== 'direct' && filtered.length > 0 && (
          <button onClick={selectAll} className="text-xs text-brand hover:text-brand/80 text-left shrink-0">
            Select all ({filtered.length})
          </button>
        )}

        {/* User list */}
        <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0">
          {filtered.map(u => {
            const name = u.full_name ?? u.email ?? 'Unknown';
            const selected = selectedIds.includes(u.id);
            return (
              <button key={u.id} onClick={() => toggle(u.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors border ${selected ? 'bg-brand/15 border-brand/30' : 'bg-foreground/5 border-transparent hover:bg-foreground/10'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${selected ? 'bg-brand/30 text-brand' : 'bg-foreground/10 text-foreground/50'}`}>
                  {name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{u.role}</p>
                </div>
                {selected && <div className="w-4 h-4 rounded-full bg-brand flex items-center justify-center shrink-0"><span className="text-[8px] text-foreground font-bold">✓</span></div>}
              </button>
            );
          })}
          {filtered.length === 0 && <p className="text-center text-muted-foreground text-sm py-6">No users found</p>}
        </div>

        <button onClick={handleCreate} disabled={loading || selectedIds.length === 0}
          className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50 shrink-0">
          {loading ? 'Creating...' : type === 'direct' ? 'Start Conversation' : `Send to ${selectedIds.length} ${selectedIds.length === 1 ? 'person' : 'people'}`}
        </button>
      </div>
    </div>
  );
}
