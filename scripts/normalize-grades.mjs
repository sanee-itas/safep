import { createClient } from '@supabase/supabase-js';

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Normalize grade string to just the number e.g. "Grade 4" -> "4", "4th" -> "4"
const gradeNum = (g) => g ? g.replace(/[^0-9]/g, '') : null;

// Fetch all student grades per school to build canonical format map
// e.g. school X has "4th" -> canonical for grade 4 is "4th"
const { data: students, error: sErr } = await s.from('students').select('grade, school_id');
if (sErr) { console.error('students:', sErr.message); process.exit(1); }

// Build map: schoolId -> { gradeNum -> canonicalGradeString }
const canonicalMap = {};
for (const st of students ?? []) {
  if (!st.grade || !st.school_id) continue;
  const num = gradeNum(st.grade);
  if (!num) continue;
  if (!canonicalMap[st.school_id]) canonicalMap[st.school_id] = {};
  // First student grade seen for this number wins as canonical
  if (!canonicalMap[st.school_id][num]) canonicalMap[st.school_id][num] = st.grade;
}

console.log('Canonical grade map:', JSON.stringify(canonicalMap, null, 2));

// Fix teacher_grades
const { data: tgs, error: tgErr } = await s.from('teacher_grades').select('id, teacher_id, school_id, grade');
if (tgErr) { console.error('teacher_grades:', tgErr.message); process.exit(1); }

let tgFixed = 0;
for (const tg of tgs ?? []) {
  const num = gradeNum(tg.grade);
  const canonical = canonicalMap[tg.school_id]?.[num];
  if (canonical && canonical !== tg.grade) {
    const { error } = await s.from('teacher_grades').update({ grade: canonical }).eq('id', tg.id);
    if (error) { console.error(`  ✗ teacher_grades ${tg.id}:`, error.message); }
    else { console.log(`  ✓ teacher_grades: "${tg.grade}" -> "${canonical}"`); tgFixed++; }
  } else {
    console.log(`  — teacher_grades: "${tg.grade}" already canonical or no match`);
  }
}

// Fix invitations with a grade
const { data: invs, error: invErr } = await s.from('invitations').select('id, email, school_id, grade').not('grade', 'is', null);
if (invErr) { console.error('invitations:', invErr.message); process.exit(1); }

let invFixed = 0;
for (const inv of invs ?? []) {
  const num = gradeNum(inv.grade);
  const canonical = canonicalMap[inv.school_id]?.[num];
  if (canonical && canonical !== inv.grade) {
    const { error } = await s.from('invitations').update({ grade: canonical }).eq('id', inv.id);
    if (error) { console.error(`  ✗ invitation ${inv.email}:`, error.message); }
    else { console.log(`  ✓ invitation ${inv.email}: "${inv.grade}" -> "${canonical}"`); invFixed++; }
  } else {
    console.log(`  — invitation ${inv.email}: "${inv.grade}" already canonical or no match`);
  }
}

console.log(`\nDone — fixed ${tgFixed} teacher_grade(s), ${invFixed} invitation(s)`);
