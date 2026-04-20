'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Send, ArrowLeft, MessageCircle, Plus, Megaphone, Smile, GraduationCap, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useMessaging, type ConversationWithMeta, type MessageWithReactions } from '@/hooks/use-messaging';
import { GlassCard } from './GlassCard';
import { NewConversationDialog } from './NewConversationDialog';
import { createClient } from '@/integrations/supabase/client';
import type { ParentContact } from '@/lib/actions/get-parent-contacts';

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

function getDisplayName(conv: ConversationWithMeta, myId: string): string {
  if (conv.title) return conv.title;
  const others = conv.participantProfiles.filter(p => p.id !== myId);
  if (!others.length) return 'Conversation';
  return others.map(p => p.full_name ?? p.email ?? 'Unknown').join(', ');
}

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

interface Props {
  canBroadcast?: boolean;
  canStartDirect?: boolean;
  initialConvId?: string;
  suggestedContacts?: ParentContact[];
}

export function MessagesUI({ canBroadcast = false, canStartDirect = true, initialConvId, suggestedContacts = [] }: Props) {
  const { user, role, schoolId } = useAuth();
  const supabase = createClient();
  const { conversations, loading, messages, messagesLoading, activeConvId, setActiveConvId, sendMessage, toggleReaction, bottomRef } = useMessaging(user?.id);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [newConvOpen, setNewConvOpen] = useState(false);
  const [reactionTarget, setReactionTarget] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [startingConv, setStartingConv] = useState<string | null>(null); // contactId being opened

  useEffect(() => {
    if (initialConvId) setActiveConvId(initialConvId);
  }, [initialConvId]);

  const openSuggestedContact = async (contactId: string) => {
    if (!user || startingConv) return;
    setStartingConv(contactId);
    try {
      // Check for existing direct conv with this contact
      const { data: myParts } = await supabase
        .from('conversation_participants').select('conversation_id').eq('user_id', user.id);
      const myConvIds = (myParts ?? []).map(p => p.conversation_id);
      if (myConvIds.length > 0) {
        const { data: otherParts } = await supabase
          .from('conversation_participants').select('conversation_id')
          .eq('user_id', contactId).in('conversation_id', myConvIds);
        if (otherParts?.length) {
          const { data: conv } = await supabase.from('conversations')
            .select('id, type').eq('id', otherParts[0].conversation_id).eq('type', 'direct').maybeSingle();
          if (conv) { setActiveConvId(conv.id); return; }
        }
      }
      // Resolve schoolId for parents
      const { getSchoolIdForUser } = await import('@/lib/actions/get-school-members');
      const sid = schoolId ?? await getSchoolIdForUser(user.id);

      // Create conversation
      const { data: conv, error: convErr } = await supabase.from('conversations').insert({
        type: 'direct', school_id: sid, created_by: user.id, title: null,
      }).select().single();
      if (convErr || !conv) {
        console.error('Failed to create conversation:', convErr?.message);
        return;
      }

      // Add both participants in one call
      const { error: partErr } = await supabase.from('conversation_participants').insert([
        { conversation_id: conv.id, user_id: user.id },
        { conversation_id: conv.id, user_id: contactId },
      ]);
      if (partErr) {
        console.error('Failed to add participants:', partErr.message);
        // Clean up the orphaned conversation
        await supabase.from('conversations').delete().eq('id', conv.id);
        return;
      }

      setActiveConvId(conv.id);
    } catch (e) {
      console.error('openSuggestedContact error:', e);
    } finally {
      setStartingConv(null);
    }
  };

  const activeConv = conversations.find(c => c.id === activeConvId);
  const displayName = activeConv ? getDisplayName(activeConv, user?.id ?? '') : '';

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const name = getDisplayName(c, user?.id ?? '').toLowerCase();
    return name.includes(search.toLowerCase()) || c.lastMessage?.toLowerCase().includes(search.toLowerCase());
  });

  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || !activeConvId || sending) return;
    setSending(true);
    await sendMessage(activeConvId, input);
    setInput('');
    inputRef.current?.focus();
    setSending(false);
  };

  const isBroadcast = activeConv?.type === 'broadcast' || activeConv?.type === 'announcement';
  const isCreator = activeConv?.created_by === user?.id;
  const canReply = !isBroadcast || isCreator;

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl shrink-0">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {activeConvId && (
              <button onClick={() => setActiveConvId(null)} className="md:hidden p-2 rounded-lg hover:bg-foreground/5 text-foreground">
                <ArrowLeft size={20} />
              </button>
            )}
            <MessageCircle size={20} className="text-brand" />
            <h1 className="font-semibold text-foreground text-lg">
              {activeConvId ? displayName : 'Messages'}
            </h1>
            {activeConv && (
              <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${activeConv.type === 'broadcast' ? 'bg-brand-accent/20 text-brand-accent' : activeConv.type === 'announcement' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-foreground/10 text-muted-foreground'}`}>
                {activeConv.type}
              </span>
            )}
          </div>
          {(canStartDirect || canBroadcast) && (
            <button onClick={() => setNewConvOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors">
              <Plus size={16} /> New
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-4 flex gap-4 min-h-0">
        {/* Sidebar */}
        <div className={`${activeConvId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 shrink-0 gap-3`}>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {loading ? (
              <p className="text-muted-foreground text-sm text-center py-8">Loading...</p>
            ) : filtered.length === 0 ? (
              <div className="py-6">
                {suggestedContacts.length > 0 ? (
                  <>
                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-3">Start a conversation</p>
                    <div className="space-y-1.5">
                      {suggestedContacts.map(c => (
                        <button key={c.id} onClick={() => openSuggestedContact(c.id)} disabled={startingConv === c.id}
                          className="w-full p-3 rounded-xl flex items-center gap-3 text-left transition-colors border bg-card border-foreground/10 hover:bg-brand/5 hover:border-brand/20">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${c.role === 'teacher' ? 'bg-brand-accent/20 text-brand-accent' : 'bg-brand/20 text-brand-light'}`}>
                            {c.role === 'teacher' ? <GraduationCap size={16} /> : <Shield size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{c.full_name ?? c.email ?? 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground">{c.label}</p>
                          </div>
                          {startingConv === c.id
                            ? <span className="text-[10px] text-muted-foreground">Opening...</span>
                            : <MessageCircle size={14} className="text-muted-foreground shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <MessageCircle size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
                    <p className="text-muted-foreground text-sm">No conversations yet</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {suggestedContacts.length > 0 && (
                  <div className="pb-2 mb-1 border-b border-foreground/10">
                    <p className="text-muted-foreground text-[10px] font-medium uppercase tracking-wider mb-1.5">Quick Contact</p>
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                      {suggestedContacts.map(c => (
                        <button key={c.id} onClick={() => openSuggestedContact(c.id)} disabled={startingConv === c.id}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-foreground/5 border border-foreground/10 hover:bg-brand/10 hover:border-brand/20 transition-colors shrink-0">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${c.role === 'teacher' ? 'bg-brand-accent/20' : 'bg-brand/20'}`}>
                            {c.role === 'teacher' ? <GraduationCap size={10} className="text-brand-accent" /> : <Shield size={10} className="text-brand-light" />}
                          </div>
                          <span className="text-xs text-foreground/80 font-medium">{c.full_name?.split(' ')[0] ?? c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {filtered.map(conv => {
                  const name = getDisplayName(conv, user?.id ?? '');
                  const isActive = activeConvId === conv.id;
                  return (
                    <button key={conv.id} onClick={() => setActiveConvId(conv.id)}
                      className={`w-full p-3 rounded-xl flex items-center gap-3 text-left transition-colors border ${isActive ? 'bg-brand/10 border-brand/20' : 'bg-card border-foreground/10 hover:bg-foreground/5'}`}>
                      <div className="relative shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold ${conv.unreadCount > 0 ? 'bg-brand/25 text-brand-light' : 'bg-brand/15 text-brand-light'}`}>
                          {conv.type === 'broadcast' ? <Megaphone size={16} /> : getInitials(name)}
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand text-[9px] font-bold flex items-center justify-center text-foreground">
                            {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'}`}>{name}</p>
                          {conv.lastMessageAt && <span className="text-[10px] text-muted-foreground shrink-0">{timeAgo(conv.lastMessageAt)}</span>}
                        </div>
                        {conv.lastMessage && <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage}</p>}
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Chat area */}
        {activeConvId ? (
          <div className="flex-1 flex flex-col bg-card border border-foreground/10 rounded-2xl overflow-hidden min-w-0">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              {messagesLoading ? (
                <p className="text-center text-muted-foreground text-sm py-8">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-8">No messages yet. Say hello!</p>
              ) : messages.map((msg, i) => {
                const isMe = msg.sender_id === user?.id;
                const prevMsg = messages[i - 1];
                const sameSender = prevMsg?.sender_id === msg.sender_id;
                const senderName = msg.senderProfile?.full_name ?? msg.senderProfile?.email ?? 'Unknown';

                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${sameSender ? 'mt-0.5' : 'mt-4'} group`}>
                    {!isMe && !sameSender && (
                      <div className="w-7 h-7 rounded-full bg-brand/20 flex items-center justify-center text-[8px] font-semibold text-brand-light shrink-0 mr-2 mt-auto mb-0.5">
                        {getInitials(senderName)}
                      </div>
                    )}
                    {!isMe && sameSender && <div className="w-7 mr-2 shrink-0" />}

                    <div className="max-w-[70%]">
                      {!isMe && !sameSender && (
                        <p className="text-[10px] text-muted-foreground mb-1 ml-1">{senderName}</p>
                      )}
                      {/* System message (temp pickup request) */}
                      {(msg.metadata as any)?.type === 'temp_pickup_request' ? (
                        <TempPickupRequestMessage msg={msg} isMe={isMe} userId={user?.id ?? ''} />
                      ) : (
                        <div className={`px-3.5 py-2.5 text-sm leading-relaxed relative ${isMe ? 'bg-brand text-primary-foreground rounded-2xl rounded-br-md' : 'bg-foreground/[0.06] text-foreground rounded-2xl rounded-bl-md'}`}>
                          <p>{msg.content}</p>
                          <p className={`text-[9px] mt-1 text-right ${isMe ? 'text-primary-foreground/50' : 'text-muted-foreground'}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      )}

                      {/* Reactions */}
                      {msg.reactions.length > 0 && (
                        <div className={`flex gap-1 mt-1 flex-wrap ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {msg.reactions.map(r => (
                            <button key={r.emoji} onClick={() => toggleReaction(msg.id, r.emoji)}
                              className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs border transition-colors ${r.reacted ? 'bg-brand/20 border-brand/30 text-brand' : 'bg-foreground/5 border-foreground/10 text-foreground/60 hover:bg-foreground/10'}`}>
                              {r.emoji} {r.count > 1 && <span>{r.count}</span>}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Reaction picker trigger */}
                      <div className={`opacity-0 group-hover:opacity-100 transition-opacity mt-1 ${isMe ? 'flex justify-end' : 'flex justify-start'}`}>
                        <button onClick={() => setReactionTarget(reactionTarget === msg.id ? null : msg.id)}
                          className="p-1 rounded-lg hover:bg-foreground/10 text-muted-foreground">
                          <Smile size={12} />
                        </button>
                      </div>

                      {/* Reaction picker */}
                      {reactionTarget === msg.id && (
                        <div className={`flex gap-1 p-2 bg-card border border-foreground/10 rounded-xl shadow-lg mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {REACTIONS.map(emoji => (
                            <button key={emoji} onClick={() => { toggleReaction(msg.id, emoji); setReactionTarget(null); }}
                              className="text-lg hover:scale-125 transition-transform">
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            {canReply && (
              <div className="px-4 py-3 border-t border-foreground/10 bg-card/50">
                <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                  <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)}
                    placeholder={isBroadcast ? 'Add to broadcast...' : 'Type a message...'}
                    disabled={sending}
                    className="flex-1 h-10 px-4 rounded-full bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand disabled:opacity-60" />
                  <button type="submit" disabled={!input.trim() || sending}
                    className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-primary-foreground disabled:opacity-40 shrink-0 hover:bg-brand/80 transition-colors">
                    <Send size={16} />
                  </button>
                </form>
              </div>
            )}
            {!canReply && (
              <div className="px-4 py-3 border-t border-foreground/10 text-center">
                <p className="text-muted-foreground text-xs">This is a broadcast — reactions only</p>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto mb-3 text-muted-foreground opacity-20" />
              <p className="text-muted-foreground text-sm">Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>

      <NewConversationDialog
        open={newConvOpen}
        onClose={() => setNewConvOpen(false)}
        onCreated={(convId) => { setNewConvOpen(false); setActiveConvId(convId); }}
        canBroadcast={canBroadcast}
      />
    </div>
  );
}

function TempPickupRequestMessage({ msg, isMe, userId }: { msg: MessageWithReactions; isMe: boolean; userId: string }) {
  const supabase = createClient();
  const meta = msg.metadata as any;
  const [status, setStatus] = useState(meta?.status ?? 'pending_approval');

  const handleReview = async (action: 'approved' | 'rejected') => {
    await supabase.from('temporary_pickups').update({
      status: action,
      reviewed_by: userId,
      reviewed_at: new Date().toISOString(),
    }).eq('id', meta.tempPickupId);
    setStatus(action);
  };

  return (
    <GlassCard className={`p-4 max-w-xs border ${status === 'approved' ? 'border-brand/30 bg-brand/5' : status === 'rejected' ? 'border-destructive/30 bg-destructive/5' : 'border-yellow-500/30 bg-yellow-500/5'}`}>
      <p className="text-xs font-semibold text-foreground mb-1">🔑 Temporary Pickup Request</p>
      <p className="text-xs text-muted-foreground mb-1">Student: <strong className="text-foreground">{meta?.studentName}</strong></p>
      <p className="text-xs text-muted-foreground mb-1">Authorized: <strong className="text-foreground">{meta?.authorizedName}</strong></p>
      <p className="text-xs text-muted-foreground mb-1">Relationship: {meta?.relationship}</p>
      <p className="text-xs text-muted-foreground mb-3">Valid until: {meta?.validUntil}</p>

      {status === 'pending_approval' && !isMe ? (
        <div className="flex gap-2">
          <button onClick={() => handleReview('approved')} className="flex-1 py-1.5 rounded-lg bg-brand text-foreground text-xs font-medium hover:bg-brand/80 transition-colors">Approve</button>
          <button onClick={() => handleReview('rejected')} className="flex-1 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors">Reject</button>
        </div>
      ) : (
        <span className={`text-xs font-semibold capitalize px-2 py-1 rounded-full ${status === 'approved' ? 'bg-brand/20 text-brand' : status === 'rejected' ? 'bg-destructive/20 text-destructive' : 'bg-yellow-500/20 text-yellow-400'}`}>
          {status.replace('_', ' ')}
        </span>
      )}
    </GlassCard>
  );
}
