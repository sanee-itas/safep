import { Megaphone, Check, AlertTriangle, Clock, Flag, MessageSquare } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { StatusBadge } from './StatusBadge';
import type { QueueItem } from '@/lib/mock-data';

interface QueueCardProps {
  item: QueueItem;
  isNext?: boolean;
  onCallStudent: (id: number) => void;
  onMarkReady: (id: number) => void;
  onMarkPickedUp: (id: number) => void;
  onVerify: (item: QueueItem) => void;
  onFlag?: (id: number) => void;
}

export function QueueCard({ item, isNext, onCallStudent, onMarkReady, onMarkPickedUp, onVerify, onFlag }: QueueCardProps) {
  const initials = item.student.split(' ').map(w => w[0]).join('');
  const hasPush = item.hasPush ?? true;

  return (
    <GlassCard className={`p-3 relative ${isNext ? 'ring-2 ring-brand shadow-lg shadow-brand/10' : ''} ${item.status === 'picked_up' ? 'opacity-50' : ''} ${item.status === 'exception' ? 'border-l-2 border-l-brand-danger' : ''}`}>
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
          item.status === 'arrived' ? 'bg-yellow-500/20 text-yellow-400' :
          item.status === 'on_my_way' ? 'bg-blue-500/20 text-blue-400' :
          item.status === 'being_prepared' ? 'bg-brand-accent/20 text-brand-accent' :
          item.status === 'picked_up' ? 'bg-brand/20 text-brand-light' :
          item.status === 'exception' ? 'bg-red-500/20 text-brand-danger' :
          'bg-foreground/10 text-foreground/50'
        }`}>
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-foreground text-sm truncate">{item.student}</h3>
            <span className="text-muted-foreground text-[10px]">{item.grade}</span>
            {item.isLate && <Clock size={12} className="text-brand-warn" />}
            {item.isRestricted && <AlertTriangle size={12} className="text-brand-danger" />}
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-muted-foreground text-xs truncate max-w-[120px]">{item.guardian}</span>
            {!hasPush && (
              <span className="px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 text-[9px] font-medium flex items-center gap-0.5">
                <MessageSquare size={8} /> SMS
              </span>
            )}
            {item.eta && <span className="text-blue-400 text-[10px] font-mono">ETA {item.eta}</span>}
            {item.arrivedAt && item.status !== 'on_my_way' && <span className="text-muted-foreground text-[10px]">{item.arrivedAt}</span>}
          </div>
          {/* Lane badge — below guardian name, not overlapping */}
          {item.lane_name && (
            <span className="inline-block mt-1 text-[9px] text-brand font-mono bg-brand/10 px-1.5 py-0.5 rounded">
              {item.lane_name}
            </span>
          )}
        </div>

        {/* Status + Action — fixed width to prevent overflow */}
        <div className="flex flex-col items-end gap-1.5 shrink-0 w-[80px]">
          <StatusBadge status={item.status} size="sm" pulse={item.status === 'arrived'} />
          {item.status === 'arrived' && (
            <button
              onClick={() => onCallStudent(item.id)}
              className="w-full px-2 py-1.5 rounded-lg bg-brand text-foreground text-[11px] font-medium btn-press flex items-center justify-center gap-1 min-h-[28px]"
            >
              <Megaphone size={11} /> Call
            </button>
          )}
          {item.status === 'being_prepared' && (
            <button
              onClick={() => onVerify(item)}
              className="w-full px-2 py-1.5 rounded-lg bg-brand-accent text-foreground text-[11px] font-medium btn-press flex items-center justify-center gap-1 min-h-[28px]"
            >
              <Check size={11} /> Verify
            </button>
          )}
          {item.status === 'exception' && onFlag && (
            <button
              onClick={() => onFlag(item.id)}
              className="w-full px-2 py-1.5 rounded-lg bg-red-500/20 text-brand-danger text-[11px] font-medium btn-press flex items-center justify-center gap-1 min-h-[28px]"
            >
              <Flag size={11} /> Review
            </button>
          )}
        </div>
      </div>

      {/* Next action highlight */}
      {isNext && (
        <div className="mt-2 pt-2 border-t border-brand/20 flex items-center gap-2">
          <span className="text-[10px] font-semibold text-brand uppercase tracking-wider">▸ Next Action</span>
        </div>
      )}
    </GlassCard>
  );
}
