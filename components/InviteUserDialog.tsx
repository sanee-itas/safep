'use client';

import { useState, useEffect } from 'react';
import { X, Mail, UserPlus, Phone, GraduationCap, Copy, Check, AlertTriangle, UserCheck } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { createClient } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useLoading } from '@/lib/loading-context';
import { createInvitation, updateInvitationRole } from '@/lib/actions/invite';
import type { Tables } from '@/integrations/supabase/types';

type SchoolRow = Tables<'schools'>;
type StudentRow = Tables<'students'>;

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lockedSchoolId?: string;
}

export function InviteUserDialog({ open, onClose, onSuccess, lockedSchoolId }: Props) {
  const supabase = createClient();
  const { isSuperAdmin, user } = useAuth();
  const { setLoading } = useLoading();

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [grade, setGrade] = useState('');
  const [role, setRole] = useState<'admin' | 'teacher' | 'parent'>('teacher');
  const [schoolId, setSchoolId] = useState(lockedSchoolId || '');
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [availableGrades, setAvailableGrades] = useState<string[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [loading, setLoadingState] = useState(false);
  const [result, setResult] = useState<{ schoolUserId: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Conflict states
  const [alreadyRegistered, setAlreadyRegistered] = useState<{ existingRole: string } | null>(null);
  const [roleMismatch, setRoleMismatch] = useState<{ existingInviteId: string; existingRole: string; newRole: string } | null>(null);

  const availableRoles = isSuperAdmin && !lockedSchoolId
    ? (['admin', 'teacher', 'parent'] as const)
    : (['teacher', 'parent'] as const);

  useEffect(() => {
    if (!open) {
      setResult(null); setEmail(''); setPhone(''); setGrade('');
      setRole('teacher'); setAlreadyRegistered(null); setRoleMismatch(null);
      setSelectedStudentIds([]); setAvailableGrades([]);
      return;
    }
    if (lockedSchoolId) {
      setSchoolId(lockedSchoolId);
      supabase.from('students').select('grade').eq('school_id', lockedSchoolId)
        .then(({ data }) => {
          const grades = [...new Set((data ?? []).map((s: any) => s.grade).filter(Boolean))] as string[];
          setAvailableGrades(grades.sort());
        });
    } else {
      supabase.from('schools').select('*').order('name').then(({ data }) => {
        setSchools(data ?? []);
        if (data?.length === 1) setSchoolId(data[0].id);
      });
    }
  }, [open, lockedSchoolId]);

  // Fetch students + available grades when school changes
  useEffect(() => {
    if (!schoolId) return;
    supabase.from('students').select('id, name, grade, school_id, created_at').eq('school_id', schoolId).order('name')
      .then(({ data }) => {
        setStudents(data ?? []);
        const grades = [...new Set((data ?? []).map((s: any) => s.grade).filter(Boolean))] as string[];
        setAvailableGrades(grades.sort());
        if (role !== 'parent') setSelectedStudentIds([]);
      });
  }, [schoolId]);

  useEffect(() => {
    if (role !== 'parent') setSelectedStudentIds([]);
  }, [role]);

  const toggleStudent = (id: string) =>
    setSelectedStudentIds(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);

  const copyId = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.schoolUserId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) { toast.error('Email is required'); return; }
    if (!phone.trim()) { toast.error('Phone number is required'); return; }
    if (!schoolId) { toast.error('Please select a school'); return; }
    if (role === 'teacher' && !grade.trim()) { toast.error('Grade is required for teachers'); return; }
    if (role === 'parent' && selectedStudentIds.length === 0) { toast.error('Please link at least one student'); return; }

    setLoadingState(true);
    setLoading(true);
    try {
      const res = await createInvitation({
        email: trimmedEmail, role, schoolId,
        phone: phone.trim(),
        grade: grade.trim() || undefined,
        studentIds: role === 'parent' ? selectedStudentIds : undefined,
        invitedBy: user!.id,
        origin: window.location.origin,
      });

      if ('conflict' in res) {
        if (res.conflict === 'already_registered') {
          setAlreadyRegistered({ existingRole: res.existingRole });
        } else {
          setRoleMismatch({ existingInviteId: res.existingInviteId, existingRole: res.existingRole, newRole: res.newRole });
        }
        return;
      }

      if ('success' in res) {
        setResult({ schoolUserId: res.schoolUserId, email: trimmedEmail });
        toast.success(`Invitation sent! School ID: ${res.schoolUserId}`);
        onSuccess();
      } else if ('error' in res) {
        toast.error(res.error);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create invitation');
    } finally {
      setLoadingState(false);
      setLoading(false);
    }
  };

  const handleConfirmRoleChange = async () => {
    if (!roleMismatch) return;
    setLoadingState(true);
    setLoading(true);
    try {
      const res = await updateInvitationRole(
        roleMismatch.existingInviteId,
        roleMismatch.newRole as any,
        grade.trim() || undefined,
        window.location.origin,
      );
      if ('success' in res) {
        toast.success(`Role updated to ${roleMismatch.newRole}. Email resent.`);
        setRoleMismatch(null);
        setResult({ schoolUserId: res.schoolUserId, email: email.trim().toLowerCase() });
        onSuccess();
      } else if ('error' in res) {
        toast.error(res.error);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update role');
    } finally {
      setLoadingState(false);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <UserPlus size={20} /> Invite User
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground">
            <X size={18} />
          </button>
        </div>

        {/* Already registered warning */}
        {alreadyRegistered ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <UserCheck size={20} className="text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-foreground text-sm font-medium">User already registered</p>
                <p className="text-muted-foreground text-xs mt-1">
                  <strong className="text-foreground">{email.trim()}</strong> already has an account as{' '}
                  <strong className="text-yellow-400 capitalize">{alreadyRegistered.existingRole}</strong>.
                  You cannot send a new invitation to an existing user.
                </p>
                <p className="text-muted-foreground text-xs mt-2">
                  To change their role, go to the Users & Roster tab and edit their role directly.
                </p>
              </div>
            </div>
            <button onClick={() => setAlreadyRegistered(null)}
              className="w-full h-10 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
              Back
            </button>
          </div>
        ) : roleMismatch ? (
          /* Role mismatch confirmation */
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-accent/10 border border-brand-accent/20">
              <AlertTriangle size={20} className="text-brand-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-foreground text-sm font-medium">Existing invitation found</p>
                <p className="text-muted-foreground text-xs mt-1">
                  <strong className="text-foreground">{email.trim()}</strong> already has a pending invitation as{' '}
                  <strong className="text-brand-accent capitalize">{roleMismatch.existingRole}</strong>.
                </p>
                <p className="text-muted-foreground text-xs mt-2">
                  Do you want to update their role to{' '}
                  <strong className="text-brand capitalize">{roleMismatch.newRole}</strong>?
                  A new email will be sent with the updated role.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleConfirmRoleChange} disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {loading ? 'Updating...' : `Yes, change to ${roleMismatch.newRole}`}
              </button>
              <button onClick={() => setRoleMismatch(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        ) : result ? (
          /* Success */
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-brand/20 flex items-center justify-center mx-auto">
              <Check size={28} className="text-brand" />
            </div>
            <div>
              <p className="text-foreground font-semibold">Invitation Sent!</p>
              <p className="text-muted-foreground text-sm mt-1">Email sent to {result.email}</p>
            </div>
            <div className="bg-foreground/5 border border-foreground/10 rounded-xl p-4">
              <p className="text-muted-foreground text-xs mb-2 uppercase tracking-wider">School ID</p>
              <p className="text-brand font-mono text-2xl font-bold tracking-widest">{result.schoolUserId}</p>
              <button onClick={copyId} className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mx-auto transition-colors">
                {copied ? <Check size={12} className="text-brand" /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy ID'}
              </button>
            </div>
            <p className="text-muted-foreground text-xs">
              Share the School ID with the user. They'll use it to sign in.
            </p>
            <button onClick={onClose} className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors">
              Done
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Role *</label>
              <div className="flex gap-2">
                {availableRoles.map(r => (
                  <button key={r} type="button" onClick={() => setRole(r)}
                    className={`flex-1 px-3 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${role === r ? 'bg-brand text-foreground' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10 border border-foreground/10'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Email *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value.toLowerCase())}
                  placeholder="user@example.com" required
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Phone *</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000" required
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
            </div>

            {role === 'teacher' && (
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Grade *</label>
                {availableGrades.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableGrades.map(g => (
                      <button key={g} type="button" onClick={() => setGrade(g)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          grade === g ? 'bg-brand text-foreground' : 'bg-foreground/5 border border-foreground/10 text-foreground/70 hover:bg-foreground/10'
                        }`}>
                        {g}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="relative">
                    <GraduationCap size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={grade} onChange={e => setGrade(e.target.value)}
                      placeholder="e.g. Grade 3, 5th Grade, Kindergarten"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
                  </div>
                )}
                {grade && <p className="text-brand text-xs mt-1 flex items-center gap-1"><GraduationCap size={10} /> {grade}</p>}
              </div>
            )}

            {!lockedSchoolId && (
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">School *</label>
                <select value={schoolId} onChange={e => setSchoolId(e.target.value)} required
                  className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
                  <option value="">Select school...</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}

            {/* Students — required for parents */}
            {role === 'parent' && schoolId && (
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  Link Children *
                  {selectedStudentIds.length > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-brand/20 text-brand text-[10px] font-semibold">
                      {selectedStudentIds.length} selected
                    </span>
                  )}
                </label>
                {students.length === 0 ? (
                  <p className="text-muted-foreground text-xs py-2 px-3 rounded-xl bg-foreground/5 border border-foreground/10">
                    No students found for this school.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {students.map(s => (
                      <button key={s.id} type="button" onClick={() => toggleStudent(s.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                          selectedStudentIds.includes(s.id)
                            ? 'bg-brand/15 border border-brand/30'
                            : 'bg-foreground/5 border border-transparent hover:bg-foreground/10'
                        }`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                          selectedStudentIds.includes(s.id) ? 'bg-brand/30 text-brand' : 'bg-foreground/10 text-foreground/50'
                        }`}>
                          {s.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground text-sm font-medium truncate">{s.name}</p>
                          <p className="text-muted-foreground text-xs">{s.grade ?? '—'}</p>
                        </div>
                        {selectedStudentIds.includes(s.id) && <Check size={14} className="text-brand shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="bg-foreground/5 rounded-xl p-3 text-xs text-muted-foreground">
              {role === 'parent'
                ? 'A School ID will be generated and emailed. Selected children will be linked to this parent automatically.'
                : 'A School ID will be generated and emailed. They\'ll use it to sign in.'}
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
              {loading ? 'Sending...' : 'Create Invitation & Send ID'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
