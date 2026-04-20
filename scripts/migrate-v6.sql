-- ============================================================
-- MIGRATE V6 — Fix messaging RLS for all roles
-- Run this in Supabase SQL editor
-- ============================================================

-- 1. conversation_participants INSERT
-- Allow: conversation creator adds anyone, OR user adds themselves
DROP POLICY IF EXISTS "conv_participants_insert" ON public.conversation_participants;
CREATE POLICY "conv_participants_insert" ON public.conversation_participants
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND c.created_by = auth.uid()
    )
    OR auth.uid() = user_id
  );

-- 2. conversation_participants UPDATE (for last_read_at)
DROP POLICY IF EXISTS "conv_participants_update" ON public.conversation_participants;
CREATE POLICY "conv_participants_update" ON public.conversation_participants
  FOR UPDATE USING (auth.uid() = user_id);

-- 3. messages INSERT — any participant can send (including parents)
DROP POLICY IF EXISTS "messages_insert" ON public.messages;
CREATE POLICY "messages_insert" ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

-- 4. profiles SELECT — all authenticated users can read profiles
-- (needed so participant names resolve in conversation list)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');

-- 5. profiles UPDATE — users can only update their own
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 6. Helper function to check conversation membership (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_conversation_participant(_conversation_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_participants
    WHERE conversation_id = _conversation_id AND user_id = _user_id
  );
$$;

-- conversation_participants SELECT — use function to avoid recursion
DROP POLICY IF EXISTS "conv_participants_select" ON public.conversation_participants;
CREATE POLICY "conv_participants_select" ON public.conversation_participants
  FOR SELECT USING (
    auth.uid() = user_id
    OR public.is_conversation_participant(conversation_id, auth.uid())
  );

-- 7. conversations SELECT — participants and creators can read
DROP POLICY IF EXISTS "conversations_select" ON public.conversations;
CREATE POLICY "conversations_select" ON public.conversations
  FOR SELECT USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = conversations.id AND cp.user_id = auth.uid()
    )
  );

-- 8. conversations INSERT — any authenticated user can create
DROP POLICY IF EXISTS "conversations_insert" ON public.conversations;
CREATE POLICY "conversations_insert" ON public.conversations
  FOR INSERT WITH CHECK (auth.uid() = created_by);
