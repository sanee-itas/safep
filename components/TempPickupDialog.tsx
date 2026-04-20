'use client';

import { useState, useEffect } from 'react';
import { X, User, Phone, Calendar, Users } from 'lucide-react';
import { createClient } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

type StudentRow = Tables<'students'>;

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  students: StudentRow[];
}

export function TempPickupDialog({ open, onClose, onSuccess, students }: Props) {
  const supabase = createClient();
  const { user, schoolId } = useAuth();
  const [studentId, setStudentId] = useState('');
  const [authorizedName, setAuthorizedName] = useState('');
  const [authorizedPhone, setAuthorizedPhone] = useState('');
  const [relationship, setRelationship] = useState('');
  const [validUntil, setValidUntil] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && students.length === 1) setStudentId(students[0].id);
    if (!open) { setAuthorizedName(''); setAuthorizedPhone(''); setRelationship(''); setStudentId(''); }
  }, [open, students]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !studentId || !schoolId) return;
    setLoading(true);
    try {
      // Insert temp pickup
      const { data: tempPickup, error } = await supabase.from('temporary_pickups').insert({
        student_id: studentId,
        created_by: user.id,
        authorized_name: authorizedName.trim(),
        authorized_phone: authorizedPhone.trim(),
        relationship: relationship.trim() || null,
        valid_until: validUntil,
        status: 'pending_approval',
      }).select().single();

      if (error) throw error;

      // Find admin/teacher to notify — get school admin
      const { data: adminRole } = await supabase
        .from('user_roles')
        .select('user_id, profiles:user_id(full_name, email)')
        .eq('school_id', schoolId)
        .in('role', ['admin', 'teacher'])
        .limit(1)
        .maybeSingle();

      if (adminRole && schoolId) {
        // Create a direct conversation with admin/teacher
        const { data: conv } = await supabase.from('conversations').insert({
          type: 'direct',
          school_id: schoolId,
          created_by: user.id,
          title: null,
        }).select().single();

        if (conv) {
          await supabase.from('conversation_participants').insert([
            { conversation_id: conv.id, user_id: user.id },
            { conversation_id: conv.id, user_id: adminRole.user_id },
          ]);

          const student = students.find(s => s.id === studentId);
          await supabase.from('messages').insert({
            conversation_id: conv.id,
            sender_id: user.id,
            content: `Temporary pickup request for ${student?.name}`,
            metadata: {
              type: 'temp_pickup_request',
              tempPickupId: tempPickup.id,
              studentName: student?.name,
              authorizedName: authorizedName.trim(),
              authorizedPhone: authorizedPhone.trim(),
              relationship: relationship.trim(),
              validUntil,
              status: 'pending_approval',
            },
          });
        }
      }

      toast.success('Temporary pickup request sent for approval');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Users size={20} /> Temporary Pickup
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><X size={18} /></button>
        </div>

        <p className="text-muted-foreground text-xs">
          Authorize someone to pick up your child. This requires admin/teacher approval.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {students.length > 1 && (
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Child *</label>
              <select value={studentId} onChange={e => setStudentId(e.target.value)} required
                className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
                <option value="">Select child...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Authorized Person's Name *</label>
            <div className="relative">
              <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" value={authorizedName} onChange={e => setAuthorizedName(e.target.value)} required
                placeholder="Full name" className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Their Phone Number *</label>
            <div className="relative">
              <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="tel" value={authorizedPhone} onChange={e => setAuthorizedPhone(e.target.value)} required
                placeholder="+1 (555) 000-0000" className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Relationship <span className="text-foreground/40">(optional)</span></label>
            <input type="text" value={relationship} onChange={e => setRelationship(e.target.value)}
              placeholder="e.g. Grandmother, Uncle, Neighbor"
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-1 block flex items-center gap-1">
              <Calendar size={13} /> Valid Until *
            </label>
            <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)}
              min={today} max={maxDate} required
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400">
            ⚠️ This request will be sent to your school admin/teacher for approval before it takes effect.
          </div>

          <button type="submit" disabled={loading || !studentId || !authorizedName || !authorizedPhone}
            className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </form>
      </div>
    </div>
  );
}
