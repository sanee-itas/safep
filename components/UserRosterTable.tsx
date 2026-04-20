'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Upload, Edit3, Trash2, Users, ShieldCheck, UserCheck, GraduationCap, UserPlus, Link, MessageCircle } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { AddStudentDialog } from './AddStudentDialog';
import { CSVImportDialog } from './CSVImportDialog';
import { InviteUserDialog } from './InviteUserDialog';
import { createClient } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';
import { deleteUser } from '@/lib/api';
import { useLoading } from '@/lib/loading-context';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

type ProfileRow = Tables<'profiles'>;
type StudentRow = Tables<'students'>;

interface UserWithRole extends ProfileRow {
  role: string;
  linkedStudents: string[];
  linkedStudentIds: string[];
  grade?: string | null;
}

const roleColors: Record<string, string> = {
  parent: 'bg-blue-500/20 text-blue-400',
  teacher: 'bg-brand-accent/20 text-brand-accent',
  admin: 'bg-brand/20 text-brand-light',
  superadmin: 'bg-purple-500/20 text-purple-400',
};

interface UserRosterProps {
  schoolId?: string;
  onMessageUser?: (userId: string) => void;
}

export function UserRosterTable({ schoolId, onMessageUser }: UserRosterProps = {}) {
  const supabase = createClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [schools, setSchools] = useState<Tables<'schools'>[]>([]);
  const [loading, setLoadingState] = useState(true);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [activeView, setActiveView] = useState<'users' | 'students'>('users');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserWithRole | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [assignGradeTarget, setAssignGradeTarget] = useState<UserWithRole | null>(null);
  const [assignGradeValue, setAssignGradeValue] = useState('');
  const [assignGradeLoading, setAssignGradeLoading] = useState(false);
  const [availableGrades, setAvailableGrades] = useState<string[]>([]);
  const [linkChildrenTarget, setLinkChildrenTarget] = useState<UserWithRole | null>(null);
  const [linkChildrenIds, setLinkChildrenIds] = useState<string[]>([]);
  const [linkChildrenLoading, setLinkChildrenLoading] = useState(false);
  const { setLoading } = useLoading();

  const fetchData = async () => {
    setLoadingState(true);
    setLoading(true);
    // Fetch profiles with roles
    let rolesQuery = supabase.from('user_roles').select('*');
    if (schoolId) rolesQuery = rolesQuery.eq('school_id', schoolId);
    const { data: roles } = await rolesQuery;

    // Get user IDs from roles to filter profiles
    const userIds = (roles ?? []).map(r => r.user_id);

    let profilesQuery = supabase.from('profiles').select('*');
    if (schoolId && userIds.length > 0) {
      profilesQuery = profilesQuery.in('id', userIds);
    } else if (schoolId) {
      // No users for this school
      setUsers([]);
      setStudents([]);
      setSchools([]);
      setLoading(false);
      return;
    }
    const { data: profiles } = await profilesQuery;

    const { data: guardianLinks } = await supabase.from('student_guardians').select('guardian_id, student_id');
    
    let studentsQuery = supabase.from('students').select('*').order('name');
    if (schoolId) studentsQuery = studentsQuery.eq('school_id', schoolId);
    const { data: allStudents } = await studentsQuery;
    
    const { data: allSchools } = await supabase.from('schools').select('*');

    // Fetch teacher grade assignments
    let tgQuery = supabase.from('teacher_grades').select('teacher_id, grade, school_id');
    if (schoolId) tgQuery = tgQuery.eq('school_id', schoolId);
    const { data: teacherGrades } = await tgQuery;

    const teacherGradeMap = new Map<string, string>();
    (teacherGrades ?? []).forEach(tg => teacherGradeMap.set(tg.teacher_id, tg.grade));

    // Collect all unique grades from students for the assign dropdown
    const gradeSet = new Set<string>();
    (allStudents ?? []).forEach(s => { if (s.grade) gradeSet.add(s.grade.trim()); });
    setAvailableGrades(Array.from(gradeSet).sort());

    const roleMap = new Map<string, string>();
    (roles ?? []).forEach(r => roleMap.set(r.user_id, r.role));

    const guardianStudentMap = new Map<string, { names: string[]; ids: string[] }>();
    (guardianLinks ?? []).forEach(g => {
      const existing = guardianStudentMap.get(g.guardian_id) || { names: [], ids: [] };
      const student = (allStudents ?? []).find(s => s.id === g.student_id);
      if (student) { existing.names.push(student.name); existing.ids.push(student.id); }
      guardianStudentMap.set(g.guardian_id, existing);
    });

    const usersWithRoles: UserWithRole[] = (profiles ?? []).map(p => ({
      ...p,
      role: roleMap.get(p.id) || 'unknown',
      linkedStudents: guardianStudentMap.get(p.id)?.names || [],
      linkedStudentIds: guardianStudentMap.get(p.id)?.ids || [],
      grade: teacherGradeMap.get(p.id) ?? null,
    }));

    setUsers(usersWithRoles);
    setStudents(allStudents ?? []);
    setSchools(allSchools ?? []);
    setLoadingState(false);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = useMemo(() => {
    let items = users;
    if (roleFilter !== 'all') items = items.filter(u => u.role === roleFilter);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(u => (u.full_name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
    }
    return items;
  }, [users, roleFilter, search]);

  const filteredStudents = useMemo(() => {
    if (!search) return students;
    const q = search.toLowerCase();
    return students.filter(s => s.name.toLowerCase().includes(q));
  }, [students, search]);

  const parentCount = users.filter(u => u.role === 'parent').length;
  const teacherCount = users.filter(u => u.role === 'teacher').length;
  const selectedSchool = schools[0]?.id || '';

  const handleAssignGrade = async () => {
    if (!assignGradeTarget || !assignGradeValue.trim()) return;
    setAssignGradeLoading(true);
    const grade = assignGradeValue.trim();
    // Get school_id for this teacher
    const { data: roleRow } = await supabase.from('user_roles').select('school_id').eq('user_id', assignGradeTarget.id).maybeSingle();
    if (!roleRow?.school_id) { toast.error('Could not find school for this teacher'); setAssignGradeLoading(false); return; }
    const { error } = await supabase.from('teacher_grades').upsert(
      { teacher_id: assignGradeTarget.id, school_id: roleRow.school_id, grade },
      { onConflict: 'school_id,grade' }
    );
    setAssignGradeLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${assignGradeTarget.full_name || assignGradeTarget.email} assigned to ${grade}`);
    setAssignGradeTarget(null);
    fetchData();
  };

  const handleLinkChildren = async () => {
    if (!linkChildrenTarget) return;
    setLinkChildrenLoading(true);
    // Remove all existing links for this parent first
    await supabase.from('student_guardians').delete().eq('guardian_id', linkChildrenTarget.id);
    // Insert new links
    if (linkChildrenIds.length > 0) {
      const { error } = await supabase.from('student_guardians').insert(
        linkChildrenIds.map(sid => ({ student_id: sid, guardian_id: linkChildrenTarget.id, permission_type: 'permanent' }))
      );
      if (error) { toast.error(error.message); setLinkChildrenLoading(false); return; }
    }
    toast.success(`Updated children for ${linkChildrenTarget.full_name || linkChildrenTarget.email}`);
    setLinkChildrenTarget(null);
    setLinkChildrenLoading(false);
    fetchData();
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error('You must be logged in to delete users');
        setDeleting(false);
        setDeleteTarget(null);
        return;
      }
      const result = await deleteUser({ data: { targetUserId: deleteTarget.id, accessToken: session.access_token } });
      if (result.success) {
        toast.success(`${deleteTarget.full_name || deleteTarget.email} has been removed`);
        fetchData();
      } else {
        toast.error(result.error || 'Failed to delete user');
        setLoading(false);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading roster...</div>;

  return (
    <div className="space-y-4">
      {/* Actions bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="w-full h-10 pl-9 pr-4 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand transition-colors" />
        </div>
        <div className="flex gap-2">
          {['users', 'students'].map(v => (
            <button key={v} onClick={() => setActiveView(v as any)} className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${activeView === v ? 'bg-brand text-foreground' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10'}`}>
              {v}
            </button>
          ))}
        </div>
        <button onClick={() => setInviteOpen(true)} className="px-4 py-2 rounded-lg bg-brand text-foreground text-sm font-medium flex items-center gap-2 hover:bg-brand/80 transition-colors">
          <UserPlus size={16} /> Invite User
        </button>
        <button onClick={() => setAddStudentOpen(true)} className="px-4 py-2 rounded-lg bg-foreground/10 text-foreground text-sm font-medium flex items-center gap-2 hover:bg-foreground/15 transition-colors">
          <Plus size={16} /> Add Student
        </button>
        <button onClick={() => setCsvOpen(true)} className="px-4 py-2 rounded-lg border border-foreground/15 text-foreground/70 text-sm font-medium flex items-center gap-2 hover:border-brand hover:text-brand transition-colors">
          <Upload size={16} /> Import CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center"><Users size={20} className="text-blue-400" /></div>
          <div><p className="text-2xl font-bold text-foreground">{parentCount}</p><p className="text-muted-foreground text-xs">Parents</p></div>
        </GlassCard>
        <GlassCard className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-accent/20 flex items-center justify-center"><ShieldCheck size={20} className="text-brand-accent" /></div>
          <div><p className="text-2xl font-bold text-foreground">{teacherCount}</p><p className="text-muted-foreground text-xs">Teachers</p></div>
        </GlassCard>
        <GlassCard className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand/20 flex items-center justify-center"><GraduationCap size={20} className="text-brand-light" /></div>
          <div><p className="text-2xl font-bold text-foreground">{students.length}</p><p className="text-muted-foreground text-xs">Students</p></div>
        </GlassCard>
      </div>

      {activeView === 'users' ? (
        <>
          <div className="flex gap-2">
            {['all', 'parent', 'teacher', 'admin'].map(r => (
              <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${roleFilter === r ? 'bg-brand text-foreground' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10'}`}>
                {r === 'all' ? 'All' : r}
              </button>
            ))}
          </div>
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-foreground/10">
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Name</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Email</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Role</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Grade / Students</th>
                    <th className="text-right px-4 py-3 text-muted-foreground font-medium text-xs">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No users found</td></tr>
                  ) : filtered.map(user => (
                    <tr key={user.id} className="border-b border-foreground/5 hover:bg-foreground/3 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{user.full_name || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${roleColors[user.role] || 'bg-foreground/10 text-foreground/50'}`}>{user.role}</span></td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {user.role === 'teacher' ? (
                          user.grade
                            ? <span className="px-2 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent text-[10px] font-medium">{user.grade}</span>
                            : <button onClick={() => { setAssignGradeTarget(user); setAssignGradeValue(''); }} className="text-xs text-brand hover:underline">Assign grade</button>
                        ) : (
                          user.linkedStudents.length > 0 ? user.linkedStudents.join(', ') : '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-right flex items-center justify-end gap-1">
                        {user.role === 'teacher' && (
                          <button onClick={() => { setAssignGradeTarget(user); setAssignGradeValue(user.grade || ''); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-brand hover:bg-brand/10 transition-colors" title="Change grade">
                            <GraduationCap size={15} />
                          </button>
                        )}
                        {user.role === 'parent' && (
                          <button onClick={() => { setLinkChildrenTarget(user); setLinkChildrenIds(user.linkedStudentIds); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-brand hover:bg-brand/10 transition-colors" title="Link children">
                            <Link size={15} />
                          </button>
                        )}
                        {onMessageUser && (user.role === 'parent' || user.role === 'teacher') && (
                          <button onClick={() => onMessageUser(user.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-brand hover:bg-brand/10 transition-colors" title="Send message">
                            <MessageCircle size={15} />
                          </button>
                        )}
                        <button onClick={() => setDeleteTarget(user)} className="p-1.5 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10 transition-colors" title="Remove user">
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-foreground/10">
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Name</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Grade</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Teacher</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">School</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">No students found</td></tr>
                ) : filteredStudents.map(s => {
                  const teacher = users.find(u => u.role === 'teacher' && u.grade && s.grade &&
                    u.grade.replace(/[^0-9]/g, '') === s.grade.replace(/[^0-9]/g, ''));
                  return (
                    <tr key={s.id} className="border-b border-foreground/5 hover:bg-foreground/3 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{s.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.grade || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {teacher
                          ? <span className="text-brand-accent">{teacher.full_name || teacher.email}</span>
                          : <span className="text-destructive/60">No teacher assigned</span>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{schools.find(sc => sc.id === s.school_id)?.name || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      <InviteUserDialog open={inviteOpen} onClose={() => setInviteOpen(false)} onSuccess={fetchData} lockedSchoolId={schoolId} />
      <AddStudentDialog open={addStudentOpen} onClose={() => setAddStudentOpen(false)} onSuccess={fetchData} />
      <CSVImportDialog open={csvOpen} onClose={() => setCsvOpen(false)} onSuccess={fetchData} schoolId={selectedSchool} />

      {/* Link Children Modal */}
      {linkChildrenTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Link Children</h3>
            <p className="text-muted-foreground text-sm">
              Select children for <strong className="text-foreground">{linkChildrenTarget.full_name || linkChildrenTarget.email}</strong>
            </p>
            {students.filter(s => !schoolId || s.school_id === schoolId).length === 0 ? (
              <p className="text-muted-foreground text-xs">No students found for this school.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {students.filter(s => !schoolId || s.school_id === schoolId).map(s => {
                  const selected = linkChildrenIds.includes(s.id);
                  return (
                    <button key={s.id} type="button"
                      onClick={() => setLinkChildrenIds(prev => selected ? prev.filter(id => id !== s.id) : [...prev, s.id])}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                        selected ? 'bg-brand/15 border border-brand/30' : 'bg-foreground/5 border border-transparent hover:bg-foreground/10'
                      }`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                        selected ? 'bg-brand/30 text-brand' : 'bg-foreground/10 text-foreground/50'
                      }`}>
                        {s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground text-sm font-medium truncate">{s.name}</p>
                        <p className="text-muted-foreground text-xs">{s.grade ?? '—'}</p>
                      </div>
                      {selected && <UserCheck size={14} className="text-brand shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={handleLinkChildren} disabled={linkChildrenLoading}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {linkChildrenLoading ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setLinkChildrenTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Grade Modal */}
      {assignGradeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-semibold text-foreground">Assign Grade</h3>
            <p className="text-muted-foreground text-sm">
              Assign <strong className="text-foreground">{assignGradeTarget.full_name || assignGradeTarget.email}</strong> to a grade.
              They will receive notifications for all students in that grade.
            </p>
            {availableGrades.length > 0 ? (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {availableGrades.map(g => (
                  <button key={g} type="button" onClick={() => setAssignGradeValue(g)}
                    className={`w-full px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                      assignGradeValue === g ? 'bg-brand/15 border border-brand/30 text-foreground' : 'bg-foreground/5 border border-transparent text-foreground/70 hover:bg-foreground/10'
                    }`}>
                    <span className="font-medium">{g}</span>
                    {users.find(u => u.role === 'teacher' && u.grade?.trim().toLowerCase() === g.trim().toLowerCase()) && (
                      <span className="ml-2 text-xs text-muted-foreground">(has teacher)</span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <input value={assignGradeValue} onChange={e => setAssignGradeValue(e.target.value)}
                placeholder="e.g. Grade 3" className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
            )}
            <div className="flex gap-2">
              <button onClick={handleAssignGrade} disabled={assignGradeLoading || !assignGradeValue.trim()}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {assignGradeLoading ? 'Saving...' : 'Assign'}
              </button>
              <button onClick={() => setAssignGradeTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove <strong>{deleteTarget?.full_name || deleteTarget?.email}</strong>? This will delete their account, role, and all associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? 'Removing...' : 'Remove User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
