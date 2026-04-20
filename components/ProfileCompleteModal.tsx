'use client';

import { useState } from 'react';
import { User, MapPin, Loader2 } from 'lucide-react';
import { createClient } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Props {
  userId: string;
  onComplete: () => void;
}

export function ProfileCompleteModal({ userId, onComplete }: Props) {
  const supabase = createClient();
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !address.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: fullName.trim(),
      address: address.trim(),
    }).eq('id', userId);
    if (error) {
      toast.error('Failed to save profile');
      setSaving(false);
      return;
    }
    toast.success('Profile saved!');
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-brand/20 flex items-center justify-center mx-auto mb-3">
            <User size={28} className="text-brand" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Complete Your Profile</h2>
          <p className="text-muted-foreground text-sm mt-1">We need a few details before you continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Full Name *</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Home Address *</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-3.5 text-muted-foreground" />
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="123 Main St, City, State, ZIP"
                required
                rows={2}
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand transition-colors resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!fullName.trim() || !address.trim() || saving}
            className="w-full h-11 rounded-xl bg-brand text-foreground font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-brand/80 transition-colors"
          >
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
