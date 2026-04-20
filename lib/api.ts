export async function deleteUser({ data }: { data: { targetUserId: string; accessToken: string } }) {
  const res = await fetch('/api/delete-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json() as Promise<{ success: boolean; error: string | null }>;
}

export async function sendInvitationEmail({ data }: { data: { email: string; role: string; schoolName: string; schoolUserId: string; studentNames?: string[]; loginUrl: string } }) {
  const res = await fetch('/api/send-invitation-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json() as Promise<{ success: boolean; error: string | null }>;
}
