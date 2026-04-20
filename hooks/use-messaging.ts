'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

type ConversationRow = Tables<'conversations'>;
type MessageRow = Tables<'messages'>;
type ReactionRow = Tables<'message_reactions'>;

export interface ConversationWithMeta extends ConversationRow {
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  participantProfiles: { id: string; full_name: string | null; email: string | null }[];
}

export interface MessageWithReactions extends MessageRow {
  reactions: { emoji: string; count: number; reacted: boolean }[];
  senderProfile: { full_name: string | null; email: string | null } | null;
}

export function useMessaging(userId: string | undefined) {
  const supabase = createClient();
  const [conversations, setConversations] = useState<ConversationWithMeta[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const activeConvIdRef = useRef<string | null>(null);
  const [messages, setMessages] = useState<MessageWithReactions[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadedConvIdRef = useRef<string | null>(null);

  const setActiveConvIdWrapped = useCallback((id: string | null) => {
    activeConvIdRef.current = id;
    setActiveConvId(id);
  }, []);

  const fetchConversations = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const { data: participations } = await supabase
      .from('conversation_participants')
      .select('conversation_id, last_read_at')
      .eq('user_id', userId);

    if (!participations?.length) { setConversations([]); setLoading(false); return; }

    const convIds = participations.map(p => p.conversation_id);

    const { data: convs } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('created_at', { ascending: false });

    const enriched: ConversationWithMeta[] = await Promise.all(
      (convs ?? []).map(async conv => {
        const { data: lastMsgs } = await supabase
          .from('messages')
          .select('content, created_at')
          .eq('conversation_id', conv.id)
          .order('created_at', { ascending: false })
          .limit(1);

        // Fetch participants then their profiles separately
        const { data: parts } = await supabase
          .from('conversation_participants')
          .select('user_id')
          .eq('conversation_id', conv.id);

        const partUserIds = (parts ?? []).map((p: any) => p.user_id);
        const { data: profiles } = partUserIds.length
          ? await supabase.from('profiles').select('id, full_name, email').in('id', partUserIds)
          : { data: [] };

        const myParticipation = participations.find(p => p.conversation_id === conv.id);
        const lastReadAt = myParticipation?.last_read_at;

        const { count: unread } = await supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('conversation_id', conv.id)
          .neq('sender_id', userId)
          .gt('created_at', lastReadAt ?? '1970-01-01');

        return {
          ...conv,
          lastMessage: lastMsgs?.[0]?.content ?? null,
          lastMessageAt: lastMsgs?.[0]?.created_at ?? null,
          unreadCount: unread ?? 0,
          participantProfiles: (profiles ?? []).map((p: any) => ({
            id: p.id,
            full_name: p.full_name ?? null,
            email: p.email ?? null,
          })),
        };
      })
    );

    enriched.sort((a, b) => {
      const aTime = a.lastMessageAt ?? a.created_at;
      const bTime = b.lastMessageAt ?? b.created_at;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    setConversations(enriched);
    setLoading(false);
  }, [userId]);

  const fetchMessages = useCallback(async (convId: string, showLoading = true) => {
    if (!userId) return;
    if (showLoading) setMessagesLoading(true);

    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    // Fetch sender profiles separately
    const senderIds = [...new Set((msgs ?? []).map((m: any) => m.sender_id))];
    const { data: profiles } = senderIds.length
      ? await supabase.from('profiles').select('id, full_name, email').in('id', senderIds)
      : { data: [] };
    const profileMap = new Map((profiles ?? []).map((p: any) => [p.id, p]));

    const { data: reactions } = (msgs ?? []).length
      ? await supabase.from('message_reactions').select('*').in('message_id', (msgs ?? []).map((m: any) => m.id))
      : { data: [] };

    const enriched: MessageWithReactions[] = (msgs ?? []).map((m: any) => {
      const msgReactions = (reactions ?? []).filter((r: any) => r.message_id === m.id);
      const emojiMap = new Map<string, { count: number; reacted: boolean }>();
      msgReactions.forEach((r: any) => {
        const existing = emojiMap.get(r.emoji) ?? { count: 0, reacted: false };
        emojiMap.set(r.emoji, { count: existing.count + 1, reacted: existing.reacted || r.user_id === userId });
      });
      const profile = profileMap.get(m.sender_id);
      return {
        ...m,
        senderProfile: profile ? { full_name: profile.full_name ?? null, email: profile.email ?? null } : null,
        reactions: Array.from(emojiMap.entries()).map(([emoji, data]) => ({ emoji, ...data })),
      };
    });

    setMessages(enriched);
    loadedConvIdRef.current = convId;
    if (showLoading) setMessagesLoading(false);

    // Mark as read
    await supabase.from('conversation_participants')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', convId)
      .eq('user_id', userId);

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [userId]);

  const sendMessage = useCallback(async (convId: string, content: string, metadata?: any) => {
    if (!userId || !content.trim()) return;
    const { error } = await supabase.from('messages').insert({
      conversation_id: convId,
      sender_id: userId,
      content: content.trim(),
      metadata: metadata ?? null,
    });
    if (!error) {
      await fetchMessages(convId, false);
    }
  }, [userId, fetchMessages]);

  const toggleReaction = useCallback(async (messageId: string, emoji: string) => {
    if (!userId) return;
    const convId = activeConvIdRef.current;
    const { data: existing } = await supabase
      .from('message_reactions')
      .select('id')
      .eq('message_id', messageId)
      .eq('user_id', userId)
      .eq('emoji', emoji)
      .maybeSingle();

    if (existing) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').insert({ message_id: messageId, user_id: userId, emoji });
    }
    if (convId) fetchMessages(convId, false);
  }, [userId, fetchMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!userId) return;
    fetchConversations();

    const channel = supabase.channel(`messages-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload: any) => {
        fetchConversations();
        if (activeConvId && payload.new?.conversation_id === activeConvId) {
          fetchMessages(activeConvId, false);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, () => {
        if (activeConvId) fetchMessages(activeConvId, false);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId, activeConvId]);

  useEffect(() => {
    if (activeConvId) {
      // Show loading only when switching to a different conversation
      const isNewConv = loadedConvIdRef.current !== activeConvId;
      fetchMessages(activeConvId, isNewConv);
    }
  }, [activeConvId]);

  return {
    conversations, loading,
    messages, messagesLoading,
    activeConvId, setActiveConvId: setActiveConvIdWrapped,
    sendMessage, toggleReaction,
    fetchConversations, bottomRef,
  };
}
