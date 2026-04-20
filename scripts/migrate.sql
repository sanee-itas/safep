-- ============================================================
-- ENUMS
-- ============================================================
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'teacher', 'parent', 'superadmin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.pickup_status AS ENUM ('not_started', 'on_my_way', 'arrived', 'picked_up', 'exception');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.schools (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  address    text,
  code       text,
  district   text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      text,
  full_name  text,
  avatar_url text,
  phone      text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role      public.app_role NOT NULL,
  school_id uuid REFERENCES public.schools(id) ON DELETE SET NULL,
  UNIQUE(user_id)
);

CREATE TABLE IF NOT EXISTS public.students (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name      text NOT NULL,
  grade     text,
  school_id uuid REFERENCES public.schools(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.student_guardians (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  guardian_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  UNIQUE(student_id, guardian_id)
);

CREATE TABLE IF NOT EXISTS public.invitations (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  role        public.app_role NOT NULL,
  school_id   uuid REFERENCES public.schools(id) ON DELETE CASCADE,
  student_ids uuid[],
  invited_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  accepted_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pickup_sessions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  guardian_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status       public.pickup_status NOT NULL DEFAULT 'not_started',
  started_at   timestamptz,
  arrived_at   timestamptz,
  completed_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  student_id uuid REFERENCES public.students(id) ON DELETE SET NULL,
  action     text NOT NULL,
  details    jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS public.app_role LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_user_school_id(_user_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT school_id FROM public.user_roles WHERE user_id = _user_id LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_role(_role public.app_role, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.has_global_role(_role public.app_role, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role AND school_id IS NULL);
$$;

CREATE OR REPLACE FUNCTION public.has_school_role(_role public.app_role, _school_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role AND school_id = _school_id);
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- RLS
-- ============================================================

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs      ENABLE ROW LEVEL SECURITY;

-- profiles: users can read/update their own
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- user_roles: users can read their own; superadmin can read all
DROP POLICY IF EXISTS "user_roles_select" ON public.user_roles;
CREATE POLICY "user_roles_select" ON public.user_roles FOR SELECT USING (
  auth.uid() = user_id OR public.has_role('superadmin', auth.uid())
);
DROP POLICY IF EXISTS "user_roles_manage_superadmin" ON public.user_roles;
CREATE POLICY "user_roles_manage_superadmin" ON public.user_roles FOR ALL USING (
  public.has_role('superadmin', auth.uid())
);

-- schools: authenticated users can read; superadmin/admin can manage
DROP POLICY IF EXISTS "schools_select" ON public.schools;
CREATE POLICY "schools_select" ON public.schools FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "schools_manage" ON public.schools;
CREATE POLICY "schools_manage" ON public.schools FOR ALL USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid())
);

-- students: school members can read; admin/superadmin can manage
DROP POLICY IF EXISTS "students_select" ON public.students;
CREATE POLICY "students_select" ON public.students FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "students_manage" ON public.students;
CREATE POLICY "students_manage" ON public.students FOR ALL USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid()) OR public.has_role('teacher', auth.uid())
);

-- student_guardians
DROP POLICY IF EXISTS "student_guardians_select" ON public.student_guardians;
CREATE POLICY "student_guardians_select" ON public.student_guardians FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "student_guardians_manage" ON public.student_guardians;
CREATE POLICY "student_guardians_manage" ON public.student_guardians FOR ALL USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid())
);

-- invitations
DROP POLICY IF EXISTS "invitations_select" ON public.invitations;
CREATE POLICY "invitations_select" ON public.invitations FOR SELECT USING (
  auth.uid()::text = invited_by::text OR public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid())
);
DROP POLICY IF EXISTS "invitations_manage" ON public.invitations;
CREATE POLICY "invitations_manage" ON public.invitations FOR ALL USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid())
);

-- pickup_sessions
DROP POLICY IF EXISTS "pickup_sessions_select" ON public.pickup_sessions;
CREATE POLICY "pickup_sessions_select" ON public.pickup_sessions FOR SELECT USING (
  auth.uid() = guardian_id OR public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid()) OR public.has_role('teacher', auth.uid())
);
DROP POLICY IF EXISTS "pickup_sessions_insert" ON public.pickup_sessions;
CREATE POLICY "pickup_sessions_insert" ON public.pickup_sessions FOR INSERT WITH CHECK (auth.uid() = guardian_id);
DROP POLICY IF EXISTS "pickup_sessions_update" ON public.pickup_sessions;
CREATE POLICY "pickup_sessions_update" ON public.pickup_sessions FOR UPDATE USING (
  auth.uid() = guardian_id OR public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid()) OR public.has_role('teacher', auth.uid())
);

-- audit_logs: admin/superadmin/teacher can read; system inserts
DROP POLICY IF EXISTS "audit_logs_select" ON public.audit_logs;
CREATE POLICY "audit_logs_select" ON public.audit_logs FOR SELECT USING (
  public.has_role('superadmin', auth.uid()) OR public.has_role('admin', auth.uid()) OR public.has_role('teacher', auth.uid())
);
DROP POLICY IF EXISTS "audit_logs_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_insert" ON public.audit_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
