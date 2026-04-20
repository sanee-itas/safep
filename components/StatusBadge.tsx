import { type PickupStatus, pickupStatusConfig } from '@/lib/mock-data';

interface StatusBadgeProps {
  status: PickupStatus;
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export function StatusBadge({ status, size = 'sm', pulse = false }: StatusBadgeProps) {
  const config = pickupStatusConfig[status];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${config.bgColor} ${config.color} ${config.borderColor} border ${sizeClasses}`}>
      {(status === 'on_my_way' || status === 'arrived' || status === 'being_prepared') && (
        <span className={`w-1.5 h-1.5 rounded-full ${status === 'on_my_way' ? 'bg-blue-400' : status === 'arrived' ? 'bg-yellow-400' : 'bg-brand-accent'} ${pulse ? 'animate-pulse-dot' : ''}`} />
      )}
      {status === 'exception' && (
        <span className="w-1.5 h-1.5 rounded-full bg-brand-danger" />
      )}
      {config.label}
    </span>
  );
}
