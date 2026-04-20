-- ============================================================
-- MIGRATE V5
-- 1. verification_code on pickup_sessions
-- 2. pickup_lanes table
-- 3. lane_id on pickup_sessions
-- ============================================================

-- 1. verification_code
ALTER TABLE public.pickup_sessions
  ADD COLUMN IF NOT EXISTS verification_code VARCHAR(8);

UPDATE public.pickup_sessions
  SET verification_code = UPPER(SUBSTRING(id::text, 1, 6))
  WHERE verification_code IS NULL;

-- 2. pickup_lanes
CREATE TABLE IF NOT EXISTS public.pickup_lanes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id   UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  position    INTEGER NOT NULL DEFAULT 0,
  capacity    INTEGER,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pickup_lanes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lanes_select" ON public.pickup_lanes;
CREATE POLICY "lanes_select" ON public.pickup_lanes FOR SELECT USING (
  school_id IN (
    SELECT school_id FROM public.user_roles WHERE user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "lanes_manage" ON public.pickup_lanes;
CREATE POLICY "lanes_manage" ON public.pickup_lanes FOR ALL USING (
  school_id IN (
    SELECT school_id FROM public.user_roles
    WHERE user_id = auth.uid() AND role IN ('admin', 'superadmin')
  )
);

-- 3. lane_id on pickup_sessions
ALTER TABLE public.pickup_sessions
  ADD COLUMN IF NOT EXISTS lane_id UUID REFERENCES public.pickup_lanes(id) ON DELETE SET NULL;

-- 4. Seed one default lane per existing school
INSERT INTO public.pickup_lanes (school_id, name, position, is_active)
SELECT id, 'Main Entrance', 0, true FROM public.schools
WHERE id NOT IN (SELECT DISTINCT school_id FROM public.pickup_lanes)
ON CONFLICT DO NOTHING;
