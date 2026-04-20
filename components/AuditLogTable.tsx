'use client';
import { useState, useEffect, useMemo } from 'react';
import { Search, Download } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { createClient } from '@/integrations/supabase/client';

interface AuditRow {
  id: string;
  created_at: string;
  action: string;
  details: any;
  user_id: string | null;
  student_id: string | null;
  profiles: { full_name: string | null; email: string | null } | null;
  students: { name: string } | null;
}

const actionColors: Record<string, string> = {
  'pickup_completed': 'text-brand-light',
  'student_called': 'text-brand-accent',
  'parent_arrived': 'text-yellow-400',
  'on_my_way': 'text-blue-400',
  'exception_flagged': 'text-brand-danger',
  'pickup_started': 'text-blue-400',
};

interface Props { schoolId?: string; }

export function AuditLogTable({ schoolId }: Props = {}) {
  const supabase = createClient();
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    let q = supabase
      .from('audit_logs')
      .select('*, profiles:user_id(full_name, email), students:student_id(name)')
      .order('created_at', { ascending: false })
      .limit(200);

    q.then(({ data }) => {
      setLogs((data ?? []) as any);
      setLoading(false);
    });
  }, [schoolId]);

  const actions = useMemo(() => ['all', ...Array.from(new Set(logs.map(l => l.action)))], [logs]);

  const filtered = useMemo(() => {
    let items = logs;
    if (actionFilter !== 'all') items = items.filter(l => l.action === actionFilter);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(l =>
        (l.profiles?.full_name ?? l.profiles?.email ?? '').toLowerCase().includes(q) ||
        (l.students?.name ?? '').toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q)
      );
    }
    return items;
  }, [logs, actionFilter, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search logs..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
        </div>
        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)}
          className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
          {actions.map(a => <option key={a} value={a}>{a === 'all' ? 'All Actions' : a.replace(/_/g, ' ')}</option>)}
        </select>
        <button className="px-4 py-2 rounded-lg border border-foreground/15 text-foreground/70 text-sm font-medium flex items-center gap-2 hover:border-brand hover:text-brand transition-colors">
          <Download size={16} /> Export
        </button>
      </div>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-foreground/10">
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Timestamp</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Action</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">User</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Student</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No logs found</td></tr>
              ) : filtered.map(log => (
                <tr key={log.id} className="border-b border-foreground/5 hover:bg-foreground/3 transition-colors">
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className={`px-4 py-3 font-medium text-xs capitalize ${actionColors[log.action] ?? 'text-foreground'}`}>
                    {log.action.replace(/_/g, ' ')}
                  </td>
                  <td className="px-4 py-3 text-foreground text-xs">
                    {log.profiles?.full_name ?? log.profiles?.email ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{log.students?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs max-w-[200px] truncate">
                    {log.details ? JSON.stringify(log.details) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
