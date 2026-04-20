'use client';
import { useEffect, useState } from 'react';
import { Clock, AlertTriangle, Users, CheckCircle, BarChart3 } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { createClient } from '@/integrations/supabase/client';

interface Props { schoolId?: string; }

export function AnalyticsCards({ schoolId }: Props = {}) {
  const supabase = createClient();
  const [stats, setStats] = useState({
    totalToday: 0, pickedUp: 0, enRoute: 0, exceptions: 0, avgWaitMin: 0,
  });
  const [hourly, setHourly] = useState<{ hour: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];

    let q = supabase.from('pickup_sessions').select('*').gte('created_at', today);

    q.then(({ data }) => {
      const sessions = data ?? [];

      // Filter by school if needed (via student_id join — approximate with all sessions for now)
      const total = sessions.length;
      const pickedUp = sessions.filter(s => s.status === 'picked_up').length;
      const enRoute = sessions.filter(s => s.status === 'on_my_way').length;
      const exceptions = sessions.filter(s => s.status === 'exception').length;

      // Avg wait: time from started_at to arrived_at
      const waits = sessions
        .filter(s => s.started_at && s.arrived_at)
        .map(s => (new Date(s.arrived_at!).getTime() - new Date(s.started_at!).getTime()) / 60000);
      const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0;

      // Hourly buckets
      const buckets: Record<string, number> = {};
      sessions.forEach(s => {
        const h = new Date(s.created_at).getHours();
        const label = `${h}:00`;
        buckets[label] = (buckets[label] ?? 0) + 1;
      });
      const hourlyData = Object.entries(buckets)
        .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
        .map(([hour, count]) => ({ hour, count }));

      setStats({ totalToday: total, pickedUp, enRoute, exceptions, avgWaitMin: avgWait });
      setHourly(hourlyData);
      setLoading(false);
    });
  }, [schoolId]);

  const maxCount = Math.max(...hourly.map(h => h.count), 1);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { icon: Users, label: 'Total Today', value: stats.totalToday, color: 'text-brand-light', bg: 'bg-brand/20' },
          { icon: CheckCircle, label: 'Picked Up', value: stats.pickedUp, color: 'text-brand-light', bg: 'bg-brand/20' },
          { icon: Clock, label: 'En Route', value: stats.enRoute, color: 'text-blue-400', bg: 'bg-blue-500/20' },
          { icon: AlertTriangle, label: 'Exceptions', value: stats.exceptions, color: 'text-brand-danger', bg: 'bg-red-500/20' },
          { icon: BarChart3, label: 'Avg Wait', value: `${stats.avgWaitMin}m`, color: 'text-brand-accent', bg: 'bg-brand-accent/20' },
        ].map(s => (
          <GlassCard key={s.label} className="p-5">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon size={20} className={s.color} />
            </div>
            <p className={`text-3xl font-bold font-mono ${s.color}`}>{s.value}</p>
            <p className="text-muted-foreground text-xs mt-1">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Hourly Pickup Volume — Today</h3>
        {hourly.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">No pickup activity yet today.</p>
        ) : (
          <div className="flex items-end gap-3 h-40">
            {hourly.map(h => (
              <div key={h.hour} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-mono text-foreground">{h.count}</span>
                <div className="w-full rounded-t-lg bg-brand/60 hover:bg-brand transition-all"
                  style={{ height: `${(h.count / maxCount) * 100}%`, minHeight: 4 }} />
                <span className="text-[10px] text-muted-foreground">{h.hour}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
