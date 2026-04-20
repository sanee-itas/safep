import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data: schools, error: schoolErr } = await supabase.from('schools').insert([
  { name: 'Maplewood Elementary', address: '123 Maple St', district: 'Northside USD', code: 'MWE001' },
  { name: 'Riverside Academy', address: '456 River Rd', district: 'Southside USD', code: 'RVA002' },
]).select();

if (schoolErr) { console.error(schoolErr.message); process.exit(1); }
console.log(`✓ Created schools: ${schools.map(s => s.name).join(', ')}`);

const [school1, school2] = schools;

const { error: studentErr } = await supabase.from('students').insert([
  { name: 'Emma Johnson', grade: '3rd', school_id: school1.id },
  { name: 'Liam Williams', grade: '5th', school_id: school1.id },
  { name: 'Olivia Brown', grade: '2nd', school_id: school1.id },
  { name: 'Noah Davis', grade: '4th', school_id: school1.id },
  { name: 'Ava Martinez', grade: '1st', school_id: school2.id },
  { name: 'Ethan Garcia', grade: '3rd', school_id: school2.id },
  { name: 'Sophia Wilson', grade: '5th', school_id: school2.id },
  { name: 'Mason Taylor', grade: '2nd', school_id: school2.id },
]);

if (studentErr) { console.error(studentErr.message); process.exit(1); }
console.log('✓ Created 8 students (4 per school, no guardian links)');
