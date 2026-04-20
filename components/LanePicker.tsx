'use client';

import { useState, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { createClient } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/GlassCard';
import type { Tables } from '@/integrations/supabase/types';

type LaneRow = Tables<'pickup_lanes'>;

interface LanePickerProps {
  schoolId: string;
  onSelect: (laneId: string | null, laneName: string | null) => void;
  onCancel: () => void;
}

export function LanePicker({ schoolId, onSelect, onCancel }: LanePickerProps) {
  const supabase = createClient();
  const [lanes, setLanes] = useState<LaneRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('pickup_lanes')
      .select('*')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('position')
      .then(({ data }) => {
        const activeLanes = data ?? [];
        setLanes(activeLanes);
        setLoading(false);
        // Auto-select if only one lane
        if (activeLanes.length === 1) {
          onSelect(activeLanes[0].id, activeLanes[0].name);
        }
        // Skip picker if no lanes configured
        if (activeLanes.length === 0) {
          onSelect(null, null);
        }
      });
  }, [schoolId]);

  if (loading) return null;
  // Auto-selected cases handled in useEffect
  if (lanes.length <= 1) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <GlassCard className="w-full max-w-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-brand" />
            <h3 className="font-semibold text-foreground">Which lane are you in?</h3>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground">
            <X size={16} />
          </button>
        </div>
        <p className="text-muted-foreground text-xs">Select your pickup lane so staff can find you quickly.</p>
        <div className="space-y-2">
          {lanes.map(lane => (
            <button
              key={lane.id}
              onClick={() => onSelect(lane.id, lane.name)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-foreground/5 border border-foreground/10 hover:bg-brand/10 hover:border-brand/30 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-brand/15 flex items-center justify-center shrink-0">
                <MapPin size={16} className="text-brand-light" />
              </div>
              <div>
                <p className="text-foreground text-sm font-medium">{lane.name}</p>
                {lane.description && (
                  <p className="text-muted-foreground text-xs">{lane.description}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
