'use client';
import { MessagesUI } from '@/components/MessagesUI';

export default function AdminPortalMessagesPage() {
  return <MessagesUI canBroadcast={true} canStartDirect={true} />;
}
