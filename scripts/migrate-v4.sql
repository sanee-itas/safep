-- ============================================================
-- INVITATIONS: add grade column for teacher invites
-- ============================================================
ALTER TABLE public.invitations ADD COLUMN IF NOT EXISTS grade text;

-- ============================================================
-- TEACHER_GRADES: one teacher per grade per school
-- ============================================================
CREATE TABLE IF NOT EXISTS public.teacher_grades (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id  uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  grade      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(school_id, grade)
);

ALTER TABLE public.teacher_grades ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "teacher_grades_select" ON public.teacher_grades;
CREATE POLICY "teacher_grades_select" ON public.teacher_grades FOR SELECT USING (
  auth.uid() = teacher_id
  OR public.has_role('superadmin', auth.uid())
  OR public.has_role('admin', auth.uid())
);

DROP POLICY IF EXISTS "teacher_grades_manage" ON public.teacher_grades;
CREATE POLICY "teacher_grades_manage" ON public.teacher_grades FOR ALL USING (
  public.has_role('superadmin', auth.uid())
  OR public.has_role('admin', auth.uid())
);

-- ============================================================
-- NOTIFICATIONS: in-app notification inbox per user
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title      text NOT NULL,
  body       text NOT NULL,
  type       text NOT NULL DEFAULT 'pickup' CHECK (type IN ('pickup', 'message', 'temp_pickup', 'system')),
  read       boolean NOT NULL DEFAULT false,
  metadata   jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select" ON public.notifications;
CREATE POLICY "notifications_select" ON public.notifications FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update" ON public.notifications;
CREATE POLICY "notifications_update" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Service role can insert notifications for any user (used by server actions)
DROP POLICY IF EXISTS "notifications_insert_service" ON public.notifications;
CREATE POLICY "notifications_insert_service" ON public.notifications FOR INSERT WITH CHECK (true);
