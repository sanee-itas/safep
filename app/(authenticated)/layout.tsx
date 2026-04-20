'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ProfileCompleteModal } from '@/components/ProfileCompleteModal';
import { createClient } from '@/integrations/supabase/client';

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [profileChecked, setProfileChecked] = useState(false);
  const [needsProfile, setNeedsProfile] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('full_name, address')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        const missing = !data?.full_name?.trim() || !(data as any)?.address?.trim();
        setNeedsProfile(missing);
        setProfileChecked(true);
      });
  }, [user]);

  if (isLoading || !profileChecked) return <LoadingOverlay show />;
  if (!isAuthenticated) return null;

  return (
    <>
      {needsProfile && user && (
        <ProfileCompleteModal
          userId={user.id}
          onComplete={() => setNeedsProfile(false)}
        />
      )}
      {children}
    </>
  );
}
