"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, Check, Copy, Navigation, MapPin, QrCode,
  UserPlus, Clock, Shield, X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BottomNav } from "@/components/BottomNav";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { TempPickupDialog } from "@/components/TempPickupDialog";
import { LanePicker } from "@/components/LanePicker";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import { notifyPickupEvent } from "@/lib/actions/notify-pickup";
import type { Tables } from "@/integrations/supabase/types";

type StudentRow = Tables<"students">;
type SessionRow = Tables<"pickup_sessions">;

function generateVerificationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function PickupPage() {
  return (
    <>
      <PickupContent />
      <div className="md:hidden"><BottomNav /></div>
    </>
  );
}

function PickupContent() {
  const { user } = useAuth();
  const supabase = createClient();

  const [children, setChildren] = useState<StudentRow[]>([]);
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Record<string, SessionRow>>({});
  const [guardians, setGuardians] = useState<any[]>([]);
  const [showQR, setShowQR] = useState(false);
  const [showDelegate, setShowDelegate] = useState(false);
  const [showLanePicker, setShowLanePicker] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [tempPickupOpen, setTempPickupOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);

    supabase.from("student_guardians").select("student_id, students(*)").eq("guardian_id", user.id)
      .then(({ data }) => {
        const students = (data ?? []).map((r: any) => r.students).filter(Boolean);
        setChildren(students);
        if (students.length > 0) setActiveChildId(students[0].id);
      });

    supabase.from("pickup_sessions").select("*").eq("guardian_id", user.id)
      .gte("created_at", todayUTC.toISOString())
      .then(({ data }) => {
        const map: Record<string, SessionRow> = {};
        (data ?? []).forEach(s => { map[s.student_id] = s; });
        setSessions(map);
      });
  }, [user]);

  // Fetch authorized guardians when active child changes
  useEffect(() => {
    if (!activeChildId) return;
    supabase
      .from("student_guardians")
      .select("guardian_id, relationship, permission_type, profiles:guardian_id(full_name, phone)")
      .eq("student_id", activeChildId)
      .then(({ data }) => {
        setGuardians((data ?? []).filter((g: any) => g.guardian_id !== user?.id));
      });
  }, [activeChildId, user]);

  const activeChild = children.find(c => c.id === activeChildId) ?? null;
  const activeSession = activeChild ? sessions[activeChild.id] : null;
  const status: string = activeSession?.status ?? "not_started";

  const handleOnMyWay = async () => {
    if (!activeChild || !user) return;
    const code = generateVerificationCode();
    const { data } = await supabase.from("pickup_sessions").insert({
      student_id: activeChild.id,
      guardian_id: user.id,
      status: "on_my_way",
      started_at: new Date().toISOString(),
      verification_code: code,
    }).select().single();
    if (data) {
      setSessions(prev => ({ ...prev, [activeChild.id]: data }));
      notifyPickupEvent({ studentId: activeChild.id, guardianId: user.id, event: "on_my_way", verificationCode: code });
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 2500);
    }
  };

  const handleImHere = async (laneId: string | null, laneName: string | null) => {
    if (!activeSession || !activeChild || !user) return;
    setShowLanePicker(false);
    const { data } = await supabase.from("pickup_sessions").update({
      status: "arrived",
      arrived_at: new Date().toISOString(),
      lane_id: laneId,
    }).eq("id", activeSession.id).select().single();
    if (data) {
      setSessions(prev => ({ ...prev, [activeChild.id]: data }));
      notifyPickupEvent({ studentId: activeChild.id, guardianId: user.id, event: "arrived" });
    }
  };

  const qrPayload = activeSession ? JSON.stringify({
    sessionId: activeSession.id,
    studentId: activeChild?.id,
    guardianId: user?.id,
    code: activeSession.verification_code,
    schoolId: activeChild?.school_id,
    lane_id: (activeSession as any).lane_id ?? null,
  }) : "";

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="px-4 md:px-6 pt-6 pb-4 flex items-center gap-3 border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <Link href="/dashboard" className="btn-press">
          <ArrowLeft size={22} className="text-foreground" />
        </Link>
        <h1 className="font-semibold text-foreground text-lg flex-1">Pickup</h1>
        {activeSession && (
          <button onClick={() => setShowQR(!showQR)}
            className="w-9 h-9 rounded-lg bg-foreground/5 flex items-center justify-center btn-press">
            <QrCode size={18} className="text-foreground/60" />
          </button>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 md:px-6 py-6 space-y-4">
        {/* Confirmation overlay */}
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand/95 animate-scale-in">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-foreground/20 flex items-center justify-center mx-auto mb-4">
                <Check size={40} className="text-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-2">You're On Your Way!</h2>
              <p className="text-foreground/80">School has been notified</p>
            </div>
          </div>
        )}

        {/* Child selector */}
        {children.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {children.map(child => (
              <button key={child.id} onClick={() => setActiveChildId(child.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl btn-press shrink-0 transition-all ${activeChildId === child.id ? 'bg-brand/20 border border-brand/30' : 'bg-foreground/5 border border-transparent'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold ${activeChildId === child.id ? 'bg-brand/30 text-brand-light' : 'bg-foreground/10 text-foreground/50'}`}>
                  {child.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <span className={`text-xs font-medium ${activeChildId === child.id ? 'text-foreground' : 'text-foreground/60'}`}>
                  {child.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Child card */}
        {activeChild && (
          <GlassCard className="p-4" glow>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand/20 flex items-center justify-center text-sm font-semibold text-brand-light">
                {activeChild.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{activeChild.name}</h3>
                <p className="text-muted-foreground text-xs">{activeChild.grade ?? 'No grade'}</p>
              </div>
              <StatusBadge status={status as any} size="sm" pulse />
            </div>

            {/* Timeline */}
            {status !== "not_started" && <PickupTimeline status={status} />}

            {/* Action */}
            <div className="mt-4">
              {status === "not_started" && (
                <button onClick={handleOnMyWay}
                  className="w-full py-4 rounded-xl font-semibold text-base btn-shimmer text-foreground text-center btn-press flex items-center justify-center gap-2">
                  <Navigation size={20} /> I'm On My Way
                </button>
              )}
              {status === "on_my_way" && (
                <button onClick={() => setShowLanePicker(true)}
                  className="w-full py-4 rounded-xl font-semibold text-base bg-yellow-500 text-foreground text-center btn-press flex items-center justify-center gap-2">
                  <MapPin size={20} /> I'm Here
                </button>
              )}
              {status === "arrived" && (
                <div className="text-center py-3 flex items-center justify-center gap-2 text-brand-warn">
                  <Clock size={16} className="animate-pulse" />
                  <span className="font-medium text-sm">Waiting for staff to prepare {activeChild.name.split(' ')[0]}...</span>
                </div>
              )}
              {status === "being_prepared" && (
                <div className="text-center py-3 flex items-center justify-center gap-2 text-brand-accent">
                  <Shield size={16} />
                  <span className="font-medium text-sm">{activeChild.name.split(' ')[0]} is on the way to you!</span>
                </div>
              )}
              {status === "picked_up" && (
                <div className="text-center py-3 flex items-center justify-center gap-2 text-brand-light">
                  <Check size={16} /><span className="font-medium text-sm">Pickup complete ✓</span>
                </div>
              )}
            </div>
          </GlassCard>
        )}

        {/* QR + Code */}
        {showQR && activeSession && (
          <GlassCard className="p-5 text-center">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-foreground text-sm">Verification QR</h4>
              <button onClick={() => setShowQR(false)} className="p-1 rounded-lg hover:bg-foreground/10 text-muted-foreground">
                <X size={16} />
              </button>
            </div>
            <div className="bg-foreground rounded-xl p-3 inline-block mb-3">
              <QRCodeSVG value={qrPayload} size={160} level="H" />
            </div>
            <p className="text-muted-foreground text-xs mb-2">Or share your code</p>
            <CopyCode code={activeSession.verification_code ?? "------"} />
            <p className="text-muted-foreground text-[10px] mt-2">Show this to staff if asked</p>
          </GlassCard>
        )}

        {/* Delegate */}
        <button onClick={() => setShowDelegate(!showDelegate)}
          className="w-full py-3 rounded-xl border border-foreground/15 text-foreground/70 text-sm flex items-center justify-center gap-2 btn-press hover:border-brand hover:text-brand transition-colors">
          <UserPlus size={16} /> Delegate Pickup
        </button>

        {showDelegate && (
          <GlassCard className="p-4">
            <h4 className="font-semibold text-foreground text-sm mb-3">Authorized Guardians</h4>
            {guardians.length === 0 ? (
              <p className="text-muted-foreground text-xs text-center py-2">No other guardians linked.</p>
            ) : (
              <div className="space-y-2">
                {guardians.map((g: any) => {
                  const profile = g.profiles;
                  const name = profile?.full_name ?? "Unknown";
                  return (
                    <div key={g.guardian_id} className="flex items-center gap-3 p-2 rounded-lg bg-foreground/5">
                      <div className="w-8 h-8 rounded-full bg-brand-accent/20 flex items-center justify-center text-[10px] font-semibold text-brand-accent">
                        {name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1">
                        <p className="text-foreground text-xs font-medium">{name}</p>
                        <p className="text-muted-foreground text-[10px]">{g.relationship ?? g.permission_type}</p>
                      </div>
                      <Check size={14} className="text-brand-light" />
                    </div>
                  );
                })}
              </div>
            )}
            <button onClick={() => setTempPickupOpen(true)}
              className="w-full mt-3 py-2 rounded-lg border border-dashed border-foreground/15 text-foreground/40 text-xs flex items-center justify-center gap-1 btn-press hover:border-brand hover:text-brand transition-colors">
              <UserPlus size={12} /> Create Guest Pass (24h)
            </button>
          </GlassCard>
        )}
      </div>

      {/* Lane picker */}
      {showLanePicker && activeChild?.school_id && (
        <LanePicker
          schoolId={activeChild.school_id}
          onSelect={(laneId, laneName) => handleImHere(laneId, laneName)}
          onCancel={() => setShowLanePicker(false)}
        />
      )}

      <TempPickupDialog
        open={tempPickupOpen}
        onClose={() => setTempPickupOpen(false)}
        onSuccess={() => setTempPickupOpen(false)}
        students={children}
      />
    </div>
  );
}

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="inline-flex items-center gap-2 font-mono text-xl font-semibold text-foreground tracking-[0.15em] btn-press">
      {code}
      {copied ? <Check size={14} className="text-brand" /> : <Copy size={14} className="text-foreground/40" />}
    </button>
  );
}

function PickupTimeline({ status }: { status: string }) {
  const steps = [
    { key: "on_my_way", label: "On My Way", icon: Navigation },
    { key: "arrived", label: "Arrived", icon: MapPin },
    { key: "being_prepared", label: "Preparing", icon: Shield },
    { key: "picked_up", label: "Picked Up", icon: Check },
  ];
  const order = ["not_started", "on_my_way", "arrived", "being_prepared", "picked_up"];
  const currentIdx = order.indexOf(status);

  return (
    <div className="flex items-center gap-1">
      {steps.map(step => {
        const stepIdx = order.indexOf(step.key);
        const isActive = currentIdx >= stepIdx;
        const isCurrent = status === step.key;
        return (
          <div key={step.key} className="flex-1 text-center">
            <div className="flex items-center justify-center mb-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isActive ? isCurrent ? "bg-brand text-foreground scale-110" : "bg-brand/30 text-brand-light" : "bg-foreground/10 text-foreground/30"}`}>
                <step.icon size={14} />
              </div>
            </div>
            <div className={`h-1 rounded-full mb-1 ${isActive ? "bg-brand" : "bg-foreground/10"}`} />
            <span className={`text-[9px] font-medium ${isActive ? "text-foreground" : "text-foreground/30"}`}>{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}
