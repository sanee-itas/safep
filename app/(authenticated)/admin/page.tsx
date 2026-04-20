"use client";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Shield, Search, TriangleAlert, Users, Plus, RotateCcw, Flag, LogOut, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import { GlassCard } from "@/components/GlassCard";
import { QueueCard } from "@/components/QueueCard";
import { VerificationModal } from "@/components/VerificationModal";
import type { QueueItem, PickupStatus } from "@/lib/mock-data";
import { getGuardianProfiles } from '@/lib/actions/get-guardian-profiles';

const filters = ["All", "Arrived", "En Route", "Preparing", "Picked Up", "Exception"] as const;
const filterToStatus: Record<string, PickupStatus | null> = {
  All: null, Arrived: "arrived", "En Route": "on_my_way",
  Preparing: "being_prepared", "Picked Up": "picked_up", Exception: "exception",
};

export default function AdminPage() {
  const { signOut, schoolId, user } = useAuth();
  const supabase = createClient();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [schoolName, setSchoolName] = useState("School");
  const [lanes, setLanes] = useState<{ id: string; name: string }[]>([]);

  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("All");
  const [activeLane, setActiveLane] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [verifyItem, setVerifyItem] = useState<QueueItem | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchQueue = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    // Resolve schoolId — teachers may have null schoolId in user_roles
    let resolvedSchoolId = schoolId;
    if (!resolvedSchoolId) {
      const { data: tgRow } = await supabase
        .from('teacher_grades')
        .select('school_id')
        .eq('teacher_id', user.id)
        .maybeSingle();
      resolvedSchoolId = tgRow?.school_id ?? null;
    }
    if (!resolvedSchoolId) { setLoading(false); return; }

    const { data: school } = await supabase.from("schools").select("name").eq("id", resolvedSchoolId).single();
    if (school) setSchoolName(school.name);

    // Fetch active lanes
    const { data: lanesData } = await supabase
      .from('pickup_lanes')
      .select('id, name')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true)
      .order('position');
    setLanes(lanesData ?? []);
    const laneMap = new Map((lanesData ?? []).map((l: any) => [l.id, l.name]));
    const { data: tg } = await supabase.from("teacher_grades")
      .select("grade").eq("teacher_id", user.id).eq("school_id", resolvedSchoolId).maybeSingle();
    const teacherGrade = tg?.grade ?? null;
    const gradeNum = (g: string | null) => g ? g.replace(/[^0-9]/g, '') : null;
    const teacherGradeNum = gradeNum(teacherGrade);

    // Fetch students for this school
    const { data: allStudents } = await supabase
      .from("students")
      .select("*, student_guardians(guardian_id)")
      .eq("school_id", resolvedSchoolId);

    // Fetch guardian profiles via server action (bypasses RLS)
    const allGuardianIds = [...new Set((allStudents ?? []).flatMap((s: any) => (s.student_guardians ?? []).map((g: any) => g.guardian_id)))];
    const guardianMap = await getGuardianProfiles(allGuardianIds);

    const students = teacherGradeNum
      ? (allStudents ?? []).filter((s: any) => gradeNum(s.grade) === teacherGradeNum)
      : (allStudents ?? []);

    const studentIds = students.map((s: any) => s.id);

    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);

    if (studentIds.length === 0) { setQueue([]); setLoading(false); return; }

    const { data: sessions } = await supabase
      .from("pickup_sessions")
      .select("*, students(name, grade)")
      .gte("created_at", todayUTC.toISOString())
      .in("student_id", studentIds)
      .order("created_at", { ascending: false });

    // Fetch guardian profiles via server action (bypasses RLS)
    const sessionGuardianIds = [...new Set((sessions ?? []).map((s: any) => s.guardian_id))];
    const sessionGuardianMap = await getGuardianProfiles(sessionGuardianIds);

    const sessionStudentIds = new Set((sessions ?? []).map((s: any) => s.student_id));

    const queueItems: QueueItem[] = [];
    let idCounter = 1;

    // Add active sessions
    for (const s of sessions ?? []) {
      const student = s.students as any;
      const guardian = sessionGuardianMap[s.guardian_id] ?? null;
      if (!student) continue;
      queueItems.push({
        id: idCounter++,
        student: student.name,
        grade: student.grade ?? "—",
        guardian: guardian?.full_name ?? guardian?.email ?? "Unknown",
        guardianAvatar: (guardian?.full_name ?? "?").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase(),
        status: s.status as PickupStatus,
        arrivedAt: s.arrived_at ? new Date(s.arrived_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : undefined,
        eta: s.status === "on_my_way" ? "~5 min" : undefined,
        lane_id: s.lane_id ?? null,
        lane_name: s.lane_id ? laneMap.get(s.lane_id) : undefined,
        verificationCode: s.verification_code ?? s.id.slice(0, 6).toUpperCase(),
        hasPush: !!(guardian?.phone),
        _sessionId: s.id,
        _studentId: s.student_id,
      } as any);
    }

    // Add students with no session as not_started
    for (const st of students ?? []) {
      if (sessionStudentIds.has(st.id)) continue;
      const guardianId = (st.student_guardians ?? [])[0]?.guardian_id;
      const guardian = guardianId ? guardianMap[guardianId] : null;
      queueItems.push({
        id: idCounter++,
        student: st.name,
        grade: st.grade ?? "—",
        guardian: guardian?.full_name ?? guardian?.email ?? "No guardian",
        guardianAvatar: (guardian?.full_name ?? "?").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase(),
        status: "not_started" as PickupStatus,
        lane_id: null,
        lane_name: undefined,
        verificationCode: st.id.slice(0, 6).toUpperCase(),
        hasPush: !!(guardian?.phone),
        _studentId: st.id,
      } as any);
    }

    setQueue(queueItems);
    setLoading(false);
  }, [schoolId, user]);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  // Real DB status updates
  const updateSessionStatus = async (item: QueueItem & { _sessionId?: string; _studentId?: string }, newStatus: PickupStatus) => {
    const anyItem = item as any;
    if (anyItem._sessionId) {
      const updates: any = { status: newStatus };
      if (newStatus === "arrived") updates.arrived_at = new Date().toISOString();
      if (newStatus === "picked_up") updates.completed_at = new Date().toISOString();
      await supabase.from("pickup_sessions").update(updates).eq("id", anyItem._sessionId);
    } else if (anyItem._studentId && newStatus !== "not_started") {
      const currentUser = (await supabase.auth.getUser()).data.user;
      if (!currentUser) return;
      const { data } = await supabase.from("pickup_sessions").insert({
        student_id: anyItem._studentId as string,
        guardian_id: currentUser.id,
        status: newStatus as any,
        started_at: new Date().toISOString(),
      } as any).select().single();
      if (data) (item as any)._sessionId = data.id;
    }
    setQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: newStatus } : q));
  };

  const handleCallStudent = (id: number) => {
    const item = queue.find(s => s.id === id);
    if (!item) return;
    updateSessionStatus(item as any, "being_prepared");
  };

  const handleVerify = (item: QueueItem) => setVerifyItem(item);

  const handleVerifyConfirm = (_method: string) => {
    if (verifyItem) updateSessionStatus(verifyItem as any, "picked_up");
    setVerifyItem(null);
  };

  const handleMarkPickedUp = (id: number) => {
    const item = queue.find(s => s.id === id);
    if (item) updateSessionStatus(item as any, "picked_up");
  };

  const handleFlagException = (id: number) => {
    const item = queue.find(s => s.id === id);
    if (item) updateSessionStatus(item as any, "exception");
  };

  const handleManualAdd = () => {
    const newItem: QueueItem = {
      id: Date.now(), student: "Walk-up Student", grade: "N/A",
      guardian: "Manual Entry", guardianAvatar: "ME", status: "arrived",
      arrivedAt: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      lane_id: activeLane ?? (lanes[0]?.id ?? null),
      lane_name: activeLane ? lanes.find(l => l.id === activeLane)?.name : lanes[0]?.name,
      verificationCode: "WALK",
    };
    setQueue(prev => [newItem, ...prev]);
    setShowManualAdd(false);
  };

  const filteredQueue = useMemo(() => {
    let items = queue;
    if (activeLane !== null) items = items.filter(s => (s as any).lane_id === activeLane);
    const statusFilter = filterToStatus[activeFilter];
    if (statusFilter) items = items.filter(s => s.status === statusFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(s => s.student.toLowerCase().includes(q) || s.guardian.toLowerCase().includes(q));
    }
    const priority: Record<PickupStatus, number> = { arrived: 0, being_prepared: 1, on_my_way: 2, not_started: 3, exception: 4, picked_up: 5 };
    return [...items].sort((a, b) => (priority[a.status] ?? 99) - (priority[b.status] ?? 99));
  }, [queue, activeFilter, activeLane, searchQuery]);

  const nextToCall = filteredQueue.find(s => s.status === "arrived");
  const stats = useMemo(() => ({
    remaining: queue.filter(s => s.status !== "picked_up").length,
    arrived: queue.filter(s => s.status === "arrived").length,
    enRoute: queue.filter(s => s.status === "on_my_way").length,
    pickedUp: queue.filter(s => s.status === "picked_up").length,
  }), [queue]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-cta flex items-center justify-center md:hidden">
              <Shield size={18} className="text-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-lg">Staff Queue</h1>
              <div className="flex items-center gap-2">
                <p className="text-muted-foreground text-xs">{schoolName}</p>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand/20 border border-brand/30">
                  <span className="status-dot animate-pulse-dot" style={{ width: 5, height: 5 }} />
                  <span className="text-brand-light text-[10px] font-medium">LIVE</span>
                </div>
              </div>
            </div>
          </div>
          <button onClick={() => signOut()} className="md:hidden flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { value: stats.remaining, label: "Remaining", color: "text-foreground" },
            { value: stats.arrived, label: "Arrived", color: "text-yellow-400" },
            { value: stats.enRoute, label: "En Route", color: "text-blue-400" },
            { value: stats.pickedUp, label: "Picked Up", color: "text-brand-light" },
          ].map(s => (
            <GlassCard key={s.label} className="p-4 text-center">
              <p className={`font-mono text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-muted-foreground text-xs mt-1">{s.label}</p>
            </GlassCard>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Queue */}
          <div className="flex-1 min-w-0">
            {/* Controls */}
            <div className="flex flex-wrap gap-3 mb-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search student or guardian..." className="w-full h-10 pl-9 pr-4 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
              {/* Lane filter */}
              {lanes.length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  <button onClick={() => setActiveLane(null)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${activeLane === null ? 'bg-brand text-foreground' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10'}`}>
                    All Lanes
                  </button>
                  {lanes.map(lane => (
                    <button key={lane.id} onClick={() => setActiveLane(lane.id)}
                      className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${activeLane === lane.id ? 'bg-brand text-foreground' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10'}`}>
                      <MapPin size={11} />{lane.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {filters.map(f => {
                  const count = f === "All" ? queue.length : queue.filter(s => s.status === filterToStatus[f]).length;
                  return (
                    <button key={f} onClick={() => setActiveFilter(f)} className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${activeFilter === f ? "bg-brand text-foreground" : "bg-foreground/5 text-foreground/60 hover:bg-foreground/10"}`}>
                      {f} <span className="opacity-60">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Queue list */}
            {loading ? (
              <div className="text-center py-12 text-muted-foreground text-sm">Loading queue...</div>
            ) : filteredQueue.length === 0 ? (
              <div className="text-center py-12">
                <Users size={32} className="text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-muted-foreground text-sm">No students in this filter</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredQueue.map(item => (
                  <QueueCard key={item.id} item={item} isNext={item.id === nextToCall?.id}
                    onCallStudent={handleCallStudent} onMarkReady={handleCallStudent}
                    onMarkPickedUp={handleMarkPickedUp} onVerify={handleVerify} onFlag={handleFlagException} />
                ))}
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="w-full lg:w-64 shrink-0 space-y-3">
            <GlassCard className="p-4 space-y-2">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Actions</h3>
              <button onClick={() => setShowManualAdd(true)} className="w-full py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm flex items-center justify-center gap-2 hover:border-brand hover:text-brand transition-colors">
                <Plus size={15} /> Manual Add
              </button>
              <button onClick={fetchQueue} className="w-full py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm flex items-center justify-center gap-2 hover:border-brand hover:text-brand transition-colors">
                <RotateCcw size={15} /> Refresh
              </button>
              <button onClick={() => setShowAlert(true)} className="w-full py-2.5 rounded-xl bg-destructive/10 text-destructive text-sm font-medium flex items-center justify-center gap-2 hover:bg-destructive/20 transition-colors">
                <TriangleAlert size={15} /> Emergency Alert
              </button>
            </GlassCard>

            {nextToCall && (
              <GlassCard className="p-4 border border-brand/30 bg-brand/5">
                <p className="text-xs font-semibold text-brand uppercase tracking-wider mb-2">▸ Next to Call</p>
                <p className="text-foreground font-medium text-sm">{nextToCall.student}</p>
                <p className="text-muted-foreground text-xs">{nextToCall.guardian}</p>
                <p className="text-muted-foreground text-xs">{nextToCall.arrivedAt}</p>
              </GlassCard>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showManualAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
          <GlassCard className="p-6 w-full max-w-sm">
            <h3 className="font-semibold text-foreground text-lg mb-2">Add Manual Pickup</h3>
            <p className="text-muted-foreground text-sm mb-4">Quick add a walk-up or unscheduled pickup.</p>
            <div className="space-y-2">
              <button onClick={handleManualAdd} className="w-full py-3 rounded-xl bg-brand text-foreground font-semibold text-sm">Add to Queue</button>
              <button onClick={() => setShowManualAdd(false)} className="w-full py-3 rounded-xl border border-foreground/15 text-foreground/70 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}

      {showAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
          <GlassCard className="p-6 w-full max-w-sm text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-4">
              <TriangleAlert size={32} className="text-destructive" />
            </div>
            <h3 className="font-semibold text-foreground text-lg mb-2">Send Emergency Alert?</h3>
            <p className="text-muted-foreground text-sm mb-6">This will notify all parents and staff immediately.</p>
            <div className="space-y-2">
              <button className="w-full py-3 rounded-xl bg-destructive text-destructive-foreground font-semibold text-sm">Confirm Emergency Alert</button>
              <button onClick={() => setShowAlert(false)} className="w-full py-3 rounded-xl border border-foreground/15 text-foreground/70 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}

      {verifyItem && <VerificationModal item={verifyItem} onConfirm={handleVerifyConfirm} onCancel={() => setVerifyItem(null)} />}
    </div>
  );
}
