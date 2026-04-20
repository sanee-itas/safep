'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { MessagesUI } from '@/components/MessagesUI';
import { NewConversationDialog } from '@/components/NewConversationDialog';
import { Megaphone } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { createClient } from '@/integrations/supabase/client';

export default function SchoolAdminMessagesPage() {
  const { user, schoolId } = useAuth();
  const supabase = createClient();
  const searchParams = useSearchParams();
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [directOpen, setDirectOpen] = useState(false);
  const [createdConvId, setCreatedConvId] = useState<string | null>(null);

  // If navigated from roster with ?userId=, open direct message dialog
  const targetUserId = searchParams.get('userId');
  useEffect(() => {
    if (targetUserId) setDirectOpen(true);
  }, [targetUserId]);

  return (
    <>
      <div className="border-b border-foreground/10 bg-card/30 px-4 md:px-6 py-2 flex justify-end">
        <button onClick={() => setBroadcastOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-brand/30 text-brand text-sm font-medium hover:bg-brand/10 transition-colors">
          <Megaphone size={15} /> Message All Parents
        </button>
      </div>
      <MessagesUI canBroadcast={true} canStartDirect={true} initialConvId={createdConvId ?? undefined} />
      <NewConversationDialog
        open={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        onCreated={(id) => { setBroadcastOpen(false); setCreatedConvId(id); }}
        canBroadcast={true}
        presetType="broadcast"
      />
      <NewConversationDialog
        open={directOpen}
        onClose={() => setDirectOpen(false)}
        onCreated={(id) => { setDirectOpen(false); setCreatedConvId(id); }}
        canBroadcast={false}
        presetType="direct"
      />
    </>
  );
}
