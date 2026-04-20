import { useState, useEffect } from 'react';
import { X, GraduationCap } from 'lucide-react';
import { createClient } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

type SchoolRow = Tables<'schools'>;

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddStudentDialog({ open, onClose, onSuccess }: Props) {
  const supabase = createClient();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [gradeOther, setGradeOther] = useState('');
  const [availableGrades, setAvailableGrades] = useState<string[]>([]);
  const [schoolId, setSchoolId] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      supabase.from('schools').select('*').order('name').then(({ data }) => {
        setSchools(data ?? []);
        if (data?.length === 1) setSchoolId(data[0].id);
      });
    } else {
      setName(''); setGrade(''); setGradeOther(''); setGuardianEmail(''); setGuardianName('');
    }
  }, [open]);

  useEffect(() => {
    if (!schoolId) return;
    supabase.from('students').select('grade').eq('school_id', schoolId)
      .then(({ data }) => {
        const grades = [...new Set((data ?? []).map((s: any) => s.grade).filter(Boolean))] as string[];
        setAvailableGrades(grades.sort());
      });
  }, [schoolId]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Student name is required'); return; }
    if (!schoolId) { toast.error('Please select a school'); return; }

    setLoading(true);
    const finalGrade = grade === '__other__' ? gradeOther.trim() : grade.trim();
    try {
      // Check for duplicate student
      const { data: existing } = await supabase.from('students').select('id').eq('name', name.trim()).eq('school_id', schoolId).eq('grade', finalGrade || '').maybeSingle();
      if (existing) { toast.error('A student with this name, grade and school already exists'); setLoading(false); return; }

      const { data: student, error } = await supabase.from('students').insert({ name: name.trim(), grade: finalGrade || null, school_id: schoolId }).select('id').single();
      if (error) throw error;

      if (guardianEmail.trim()) {
        // Check for existing invitation
        const { data: existingInv } = await supabase.from('invitations').select('id, student_ids').eq('email', guardianEmail.trim().toLowerCase()).eq('accepted_at', null as any).maybeSingle();
        if (existingInv) {
          // Update existing invitation to add this student
          const currentIds = (existingInv.student_ids as string[]) || [];
          if (!currentIds.includes(student.id)) {
            await supabase.from('invitations').update({ student_ids: [...currentIds, student.id] }).eq('id', existingInv.id);
          }
        } else {
          await supabase.from('invitations').insert({
            email: guardianEmail.trim().toLowerCase(),
            role: 'parent' as const,
            school_id: schoolId,
            student_ids: [student.id],
          });
        }
        toast.success('Student added & parent invitation created');
      } else {
        toast.success('Student added');
      }

      setName(''); setGrade(''); setGuardianEmail(''); setGuardianName('');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Add Student</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Student Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Grade</label>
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
                <button type="button" onClick={() => setGrade('__other__')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    grade === '__other__' ? 'bg-brand text-foreground' : 'bg-foreground/5 border border-foreground/10 text-foreground/70 hover:bg-foreground/10'
                  }`}>
                  + New grade
                </button>
              </div>
            ) : null}
            {(grade === '__other__' || availableGrades.length === 0) && (
              <div className="relative mt-1.5">
                <GraduationCap size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={gradeOther} onChange={e => setGradeOther(e.target.value)}
                  placeholder="e.g. 4th, Grade 4, Kindergarten"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
            )}
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">School *</label>
            <select value={schoolId} onChange={e => setSchoolId(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
              <option value="">Select school...</option>
              {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="border-t border-foreground/10 pt-3">
            <p className="text-xs text-muted-foreground mb-2">Optional: Invite a parent/guardian</p>
            <label className="text-sm text-muted-foreground mb-1 block">Guardian Name</label>
            <input value={guardianName} onChange={e => setGuardianName(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand mb-2" />
            <label className="text-sm text-muted-foreground mb-1 block">Guardian Email</label>
            <input type="email" value={guardianEmail} onChange={e => setGuardianEmail(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>
          <button type="submit" disabled={loading} className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
            {loading ? 'Adding...' : 'Add Student'}
          </button>
        </form>
      </div>
    </div>
  );
}
