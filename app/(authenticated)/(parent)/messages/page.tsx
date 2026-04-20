'use client';
import { useState, useEffect } from 'react';
import { MessagesUI } from '@/components/MessagesUI';
import { BottomNav } from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { getParentContacts, type ParentContact } from '@/lib/actions/get-parent-contacts';

export default function MessagesPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<ParentContact[]>([]);

  useEffect(() => {
    if (!user) return;
    getParentContacts(user.id).then(setContacts);
  }, [user]);

  return (
    <>
      <MessagesUI
        canBroadcast={false}
        canStartDirect={true}
        suggestedContacts={contacts}
      />
      <div className="md:hidden"><BottomNav /></div>
    </>
  );
}
