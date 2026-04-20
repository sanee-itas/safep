"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Car,
  Check,
  Clock,
  UserPlus,
  MessageCircle,
  CalendarX,
  Navigation,
  MapPin,
  QrCode,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import mascotDog from "@/public/assets/mascot-dog.png";
import mascotBear from "@/public/assets/mascot-bear.png";
import { BottomNav } from "@/components/BottomNav";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { TempPickupDialog } from "@/components/TempPickupDialog";
import { LanePicker } from "@/components/LanePicker";
import { notifyPickupEvent } from "@/lib/actions/notify-pickup";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type StudentRow = Tables<"students">;
type PickupSessionRow = Tables<"pickup_sessions">;

export default function DashboardPage() {
  return (
    <>
      <DashboardGuard />
      <div className="md:hidden">
        <BottomNav />
      </div>
    </>
  );
}

function DashboardGuard() {
  const { role, user, isLoading } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [hasChildren, setHasChildren] = useState(false);
  const supabase = createClient();

  // Redirect non-parents to their correct portal
  useEffect(() => {
    if (isLoading || !role) return;
    if (role === 'teacher') router.replace('/admin');
    else if (role === 'admin') router.replace('/school-admin');
    else if (role === 'superadmin') router.replace('/admin-portal');
  }, [role, isLoading, router]);

  useEffect(() => {
    if (isLoading) return;
    if (role !== 'parent' || !user) {
      setChecking(false);
      setHasChildren(true);
      return;
    }
    // Realtime subscription on student_guardians
    const channel = supabase
      .channel("guardian-children")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_guardians",
          filter: `guardian_id=eq.${user.id}`,
        },
        () => {
          supabase
            .from("student_guardians")
            .select("id")
            .eq("guardian_id", user.id)
            .limit(1)
            .then(({ data }) => setHasChildren(!!data?.length));
        },
      )
      .subscribe();

    supabase
      .from("student_guardians")
      .select("id")
      .eq("guardian_id", user.id)
      .limit(1)
      .then(({ data }) => {
        setHasChildren(!!data?.length);
        setChecking(false);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, user]);

  if (checking) return null;
  if (!hasChildren && role === "parent") return <WaitingScreen />;
  return <DashboardContent />;
}

function WaitingScreen() {
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <Image
        src={mascotBear}
        alt=""
        className="w-24 h-24 object-contain animate-float mb-6"
      />
      <h1 className="font-semibold text-foreground text-xl mb-2">
        You're all set!
      </h1>
      <p className="text-muted-foreground text-sm max-w-xs mb-2">
        Your account is ready. Your school admin is linking your children to
        your account.
      </p>
      <p className="text-muted-foreground text-xs max-w-xs mb-8">
        This page will update automatically once they're linked. Contact your
        school if this takes too long.
      </p>
      <button
        onClick={() => signOut()}
        className="text-xs text-muted-foreground hover:text-destructive transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const supabase = createClient();
  const [children, setChildren] = useState<StudentRow[]>([]);
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Record<string, PickupSessionRow>>(
    {},
  );
  const [profile, setProfile] = useState<{
    full_name: string | null;
    email: string | null;
  } | null>(null);
  const [tempPickupOpen, setTempPickupOpen] = useState(false);
  const [showLanePicker, setShowLanePicker] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Fetch profile
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data));

    // Fetch linked children
    supabase
      .from("student_guardians")
      .select("student_id, students(*)")
      .eq("guardian_id", user.id)
      .then(({ data }) => {
        const students = (data ?? [])
          .map((r: any) => r.students)
          .filter(Boolean);
        setChildren(students);
        if (students.length > 0) setActiveChildId(students[0].id);
      });

    // Fetch today's active pickup sessions
    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);
    supabase
      .from("pickup_sessions")
      .select("*")
      .eq("guardian_id", user.id)
      .gte("created_at", todayUTC.toISOString())
      .then(({ data }) => {
        const map: Record<string, PickupSessionRow> = {};
        (data ?? []).forEach((s) => {
          map[s.student_id] = s;
        });
        setSessions(map);
      });
  }, [user]);

  const activeChild =
    children.find((c) => c.id === activeChildId) ?? children[0] ?? null;
  const activeSession = activeChild ? sessions[activeChild.id] : null;
  const firstName =
    profile?.full_name?.split(" ")[0] ??
    profile?.email?.split("@")[0] ??
    "there";
  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const handleOnMyWay = async () => {
    if (!activeChild || !user) return;
    const code = Array.from(
      { length: 6 },
      () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)],
    ).join("");
    const { data } = await supabase
      .from("pickup_sessions")
      .insert({
        student_id: activeChild.id,
        guardian_id: user.id,
        status: "on_my_way",
        started_at: new Date().toISOString(),
        verification_code: code,
      })
      .select()
      .single();
    if (data) {
      setSessions((prev) => ({ ...prev, [activeChild.id]: data }));
      notifyPickupEvent({
        studentId: activeChild.id,
        guardianId: user.id,
        event: "on_my_way",
        verificationCode: code,
      });
    }
  };

  const handleImHere = async (laneId: string | null) => {
    if (!activeSession || !activeChild || !user) return;
    setShowLanePicker(false);
    const { data } = await supabase
      .from("pickup_sessions")
      .update({
        status: "arrived",
        arrived_at: new Date().toISOString(),
        lane_id: laneId,
      })
      .eq("id", activeSession.id)
      .select()
      .single();
    if (data) {
      setSessions((prev) => ({ ...prev, [activeChild.id]: data }));
      notifyPickupEvent({
        studentId: activeChild.id,
        guardianId: user.id,
        event: "arrived",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header only */}
      <header className="md:hidden border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Image src={mascotDog} alt="" className="w-9 h-9 object-contain" />
            <div>
              <h1 className="font-semibold text-foreground text-base">
                {greeting()}, {firstName} 👋
              </h1>
              <p className="text-muted-foreground text-xs">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              className="p-2 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Bell size={20} className="text-foreground/80" />
            </Link>
            <Link
              href="/profile"
              className="w-9 h-9 rounded-full bg-brand/15 flex items-center justify-center text-xs font-semibold text-brand border border-brand/20"
            >
              {initials}
            </Link>
          </div>
        </div>
      </header>
      {/* Desktop page title */}
      <div className="hidden md:block border-b border-foreground/10 bg-card/30 px-6 py-4">
        <h1 className="font-semibold text-foreground text-xl">
          {greeting()}, {firstName} 👋
        </h1>
        <p className="text-muted-foreground text-sm">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Child selector — multi-child: show per-child pickup action */}
            {children.length > 1 && (
              <div className="space-y-2 animate-fade-up">
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {children.map((child) => {
                    const isActive = activeChildId === child.id;
                    const session = sessions[child.id];
                    return (
                      <button
                        key={child.id}
                        onClick={() => setActiveChildId(child.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl btn-press transition-all shrink-0 ${isActive ? "bg-brand/20 border border-brand/30" : "bg-foreground/5 border border-transparent"}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-semibold ${isActive ? "bg-brand/30 text-brand-light" : "bg-foreground/10 text-foreground/50"}`}
                        >
                          {child.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="text-left">
                          <p
                            className={`text-xs font-medium ${isActive ? "text-foreground" : "text-foreground/60"}`}
                          >
                            {child.name.split(" ")[0]}
                          </p>
                          <StatusBadge
                            status={(session?.status ?? "not_started") as any}
                            size="sm"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
                {/* Per-child action row */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {children.map((child) => {
                    const session = sessions[child.id];
                    const status = session?.status ?? "not_started";
                    if (status === "picked_up") return null;
                    return (
                      <button
                        key={child.id}
                        onClick={async (e) => {
                          e.stopPropagation();
                          setActiveChildId(child.id);
                          if (!status || status === "not_started") {
                            const { data } = await supabase
                              .from("pickup_sessions")
                              .insert({
                                student_id: child.id,
                                guardian_id: user!.id,
                                status: "on_my_way",
                                started_at: new Date().toISOString(),
                              })
                              .select()
                              .single();
                            if (data) {
                              setSessions((prev) => ({
                                ...prev,
                                [child.id]: data,
                              }));
                              notifyPickupEvent({
                                studentId: child.id,
                                guardianId: user!.id,
                                event: "on_my_way",
                              });
                            }
                          } else if (status === "on_my_way") {
                            const { data } = await supabase
                              .from("pickup_sessions")
                              .update({
                                status: "arrived",
                                arrived_at: new Date().toISOString(),
                              })
                              .eq("id", session!.id)
                              .select()
                              .single();
                            if (data) {
                              setSessions((prev) => ({
                                ...prev,
                                [child.id]: data,
                              }));
                              notifyPickupEvent({
                                studentId: child.id,
                                guardianId: user!.id,
                                event: "arrived",
                              });
                            }
                          }
                        }}
                        className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium btn-press transition-colors ${
                          status === "not_started"
                            ? "bg-brand/20 text-brand-light hover:bg-brand/30"
                            : status === "on_my_way"
                              ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                              : "bg-foreground/10 text-foreground/40 cursor-default"
                        }`}
                      >
                        {child.name.split(" ")[0]}:{" "}
                        {status === "not_started"
                          ? "On My Way"
                          : status === "on_my_way"
                            ? "I'm Here"
                            : status.replace("_", " ")}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pickup card */}
            {activeChild ? (
              <GlassCard
                className="p-5 animate-fade-up-1 overflow-hidden relative"
                glow
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="status-dot animate-pulse-dot" />
                    <span className="text-brand-light text-xs font-medium">
                      School in Session
                    </span>
                  </div>
                  <StatusBadge
                    status={(activeSession?.status ?? "not_started") as any}
                    size="sm"
                    pulse
                  />
                </div>

                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-full bg-brand/20 flex items-center justify-center text-sm font-semibold text-brand-light">
                    {activeChild.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground text-base">
                      {activeChild.name}
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      {activeChild.grade ?? "No grade"}
                    </p>
                  </div>
                  <Link
                    href="/pickup"
                    className="w-9 h-9 rounded-lg bg-foreground/5 flex items-center justify-center btn-press"
                  >
                    <QrCode size={18} className="text-foreground/60" />
                  </Link>
                </div>

                <div className="mt-2">
                  {!activeSession || activeSession.status === "not_started" ? (
                    <button
                      onClick={handleOnMyWay}
                      className="w-full py-4 rounded-xl font-semibold text-base btn-shimmer text-foreground text-center btn-press flex items-center justify-center gap-2"
                    >
                      <Navigation size={20} /> I'm On My Way
                    </button>
                  ) : activeSession.status === "on_my_way" ? (
                    <button
                      onClick={() => setShowLanePicker(true)}
                      className="w-full py-4 rounded-xl font-semibold text-base bg-yellow-500 text-foreground text-center btn-press flex items-center justify-center gap-2"
                    >
                      <MapPin size={20} /> I'm Here
                    </button>
                  ) : activeSession.status === "arrived" ? (
                    <div className="text-center py-3 flex items-center justify-center gap-2 text-brand-warn">
                      <Clock size={16} className="animate-pulse" />
                      <span className="font-medium text-sm">
                        Waiting for staff to prepare{" "}
                        {activeChild.name.split(" ")[0]}...
                      </span>
                    </div>
                  ) : activeSession.status === "picked_up" ? (
                    <div className="text-center py-3 flex items-center justify-center gap-2 text-brand-light">
                      <Check size={16} />
                      <span className="font-medium text-sm">
                        Pickup complete ✓
                      </span>
                    </div>
                  ) : null}
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-5 text-center animate-fade-up-1">
                <p className="text-muted-foreground text-sm">
                  No children linked yet.
                </p>
                {/* <Link href="/onboarding" className="text-brand text-xs mt-1 inline-block">Complete onboarding →</Link> */}
              </GlassCard>
            )}
          </div>
          {/* end lg:col-span-2 */}

          {/* Right column */}
          <div className="space-y-5">
            {/* Quick actions */}
            <div
              className="grid grid-cols-2 gap-3 animate-fade-up-2"
              onClick={(e) => e.stopPropagation()}
            >
              {[
                {
                  icon: Clock,
                  label: "Early Pickup",
                  color: "text-brand-light",
                  bg: "bg-brand-light/10",
                  href: "/schedule",
                },
                {
                  icon: UserPlus,
                  label: "Delegate",
                  color: "text-brand-accent",
                  bg: "bg-brand-accent/10",
                  href: null,
                  onClick: () => setTempPickupOpen(true),
                },
                {
                  icon: MessageCircle,
                  label: "Message",
                  color: "text-brand-warn",
                  bg: "bg-brand-warn/10",
                  href: "/messages",
                },
                {
                  icon: CalendarX,
                  label: "Absent",
                  color: "text-brand-danger",
                  bg: "bg-brand-danger/10",
                  href: "/schedule",
                },
              ].map((a) =>
                a.href ? (
                  <Link
                    key={a.label}
                    href={a.href}
                    className="glass-card flex flex-col items-center gap-2 py-4 px-3 btn-press w-full hover:bg-foreground/5 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${a.bg} flex items-center justify-center`}
                    >
                      <a.icon size={18} className={a.color} />
                    </div>
                    <span className="text-muted-foreground text-xs font-medium">
                      {a.label}
                    </span>
                  </Link>
                ) : (
                  <button
                    key={a.label}
                    onClick={a.onClick}
                    className="glass-card flex flex-col items-center gap-2 py-4 px-3 btn-press w-full hover:bg-foreground/5 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${a.bg} flex items-center justify-center`}
                    >
                      <a.icon size={18} className={a.color} />
                    </div>
                    <span className="text-muted-foreground text-xs font-medium">
                      {a.label}
                    </span>
                  </button>
                ),
              )}
            </div>

            {/* Today's activity */}
            <div className="animate-fade-up-3 space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-foreground text-sm">
                  Today's Activity
                </h2>
              </div>
              {Object.values(sessions).length === 0 ? (
                <GlassCard className="p-4 text-center">
                  <p className="text-muted-foreground text-xs">
                    No pickup activity today yet.
                  </p>
                </GlassCard>
              ) : (
                <div className="space-y-2">
                  {Object.values(sessions).map((session) => {
                    const child = children.find(
                      (c) => c.id === session.student_id,
                    );
                    return (
                      <div
                        key={session.id}
                        className="glass-card p-3 flex items-center gap-3 border-l-2 border-l-brand rounded-l-none"
                      >
                        <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center shrink-0">
                          <Car size={14} className="text-brand" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground text-xs">
                            {child?.name ?? "Unknown"} —{" "}
                            <span className="capitalize">
                              {session.status.replace("_", " ")}
                            </span>
                          </p>
                          <p className="text-muted-foreground text-[10px] mt-0.5">
                            {session.started_at
                              ? new Date(session.started_at).toLocaleTimeString(
                                  [],
                                  { hour: "2-digit", minute: "2-digit" },
                                )
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          {/* end right column */}
        </div>
        {/* end grid */}
      </div>
      {/* end max-w */}

      <TempPickupDialog
        open={tempPickupOpen}
        onClose={() => setTempPickupOpen(false)}
        onSuccess={() => setTempPickupOpen(false)}
        students={children}
      />

      {showLanePicker && activeChild?.school_id && (
        <LanePicker
          schoolId={activeChild.school_id}
          onSelect={(laneId) => handleImHere(laneId)}
          onCancel={() => setShowLanePicker(false)}
        />
      )}
    </div>
  );
}
