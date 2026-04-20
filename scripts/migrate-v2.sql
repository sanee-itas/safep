-- ============================================================
-- ADD school_user_id TO profiles
-- ============================================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_user_id text UNIQUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notification_prefs_set boolean DEFAULT false;

-- ============================================================
-- ADD phone + school_user_id TO invitations
-- ============================================================
ALTER TABLE public.invitations ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.invitations ADD COLUMN IF NOT EXISTS school_user_id text;

-- ============================================================
-- SEQUENCE TABLE for generating IDs per school
-- ============================================================
CREATE TABLE IF NOT EXISTS public.school_id_sequences (
  school_id uuid PRIMARY KEY REFERENCES public.schools(id) ON DELETE CASCADE,
  last_seq  integer NOT NULL DEFAULT 0
);

-- ============================================================
-- FUNCTION: generate_school_user_id(school_id)
-- Returns next ID like MWE-2025-0042
-- ============================================================
CREATE OR REPLACE FUNCTION public.generate_school_user_id(_school_id uuid)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  _code text;
  _seq  integer;
  _year text;
BEGIN
  SELECT COALESCE(code, 'SCH') INTO _code FROM public.schools WHERE id = _school_id;
  _year := to_char(now(), 'YYYY');

  INSERT INTO public.school_id_sequences (school_id, last_seq)
  VALUES (_school_id, 1)
  ON CONFLICT (school_id) DO UPDATE
    SET last_seq = school_id_sequences.last_seq + 1
  RETURNING last_seq INTO _seq;

  RETURN upper(_code) || '-' || _year || '-' || lpad(_seq::text, 4, '0');
END;
$$;

-- ============================================================
-- RLS: student_guardians — remove parent insert, keep admin/teacher/superadmin
-- ============================================================
DROP POLICY IF EXISTS "student_guardians_insert_own" ON public.student_guardians;
DROP POLICY IF EXISTS "student_guardians_manage" ON public.student_guardians;
DROP POLICY IF EXISTS "student_guardians_manage_admin" ON public.student_guardians;

CREATE POLICY "student_guardians_select" ON public.student_guardians FOR SELECT USING (
  auth.uid() = guardian_id
  OR public.has_role('superadmin', auth.uid())
  OR public.has_role('admin', auth.uid())
  OR public.has_role('teacher', auth.uid())
);

CREATE POLICY "student_guardians_manage" ON public.student_guardians FOR ALL USING (
  public.has_role('superadmin', auth.uid())
  OR public.has_role('admin', auth.uid())
  OR public.has_role('teacher', auth.uid())
);

-- ============================================================
-- RLS: school_id_sequences
-- ============================================================
ALTER TABLE public.school_id_sequences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seq_manage_admin" ON public.school_id_sequences FOR ALL USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid())
);
