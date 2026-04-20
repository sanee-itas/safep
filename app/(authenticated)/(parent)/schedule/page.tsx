"use client";
import { useState, useEffect } from "react";
import { Calendar, AlertTriangle, XCircle, Car } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { GlassCard } from "@/components/GlassCard";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import {
  startOfWeek, endOfWeek, eachDayOfInterval, isWeekend,
  isToday, isSameDay, format, isPast, endOfDay,
} from "date-fns";

interface DayEntry {
  date: Date;
  sessions: any[];
}

export default function SchedulePage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays: DayEntry[] = eachDayOfInterval({ start: weekStart, end: weekEnd })
    .filter(d => !isWeekend(d))
    .map(date => ({
      date,
      sessions: sessions.filter(s => isSameDay(new Date(s.created_at), date)),
    }));

  useEffect(() => {
    if (!user) return;
    supabase
      .from("pickup_sessions")
      .select("*, students(name, grade)")
      .eq("guardian_id", user.id)
      .gte("created_at", weekStart.toISOString())
      .lte("created_at", weekEnd.toISOString())
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        setSessions(data ?? []);
        setLoading(false);
      });
  }, [user]);

  const selectedDay = weekDays.find(d => isSameDay(d.date, selectedDate));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center gap-3">
          <Calendar size={20} className="text-brand" />
          <div>
            <h1 className="font-semibold text-foreground text-lg">Schedule</h1>
            <p className="text-muted-foreground text-xs">This week's pickup activity</p>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="max-w-2xl space-y-6">
          {/* Week selector */}
          <div className="flex gap-2">
            {weekDays.map(({ date, sessions: daySessions }) => {
              const active = isSameDay(date, selectedDate);
              const today = isToday(date);
              return (
                <button key={date.toISOString()} onClick={() => setSelectedDate(date)}
                  className={`flex-1 text-center py-3 rounded-xl transition-all ${active ? "bg-brand text-foreground" : "bg-foreground/5 text-foreground/60 hover:bg-foreground/10"}`}>
                  <p className="text-[10px] font-medium">{format(date, "EEE")}</p>
                  <p className="text-lg font-semibold mt-0.5">{format(date, "d")}</p>
                  {daySessions.length > 0 && (
                    <div className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 ${active ? "bg-foreground/60" : "bg-brand"}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected day detail */}
          {loading ? (
            <p className="text-muted-foreground text-sm text-center py-8">Loading...</p>
          ) : !selectedDay || selectedDay.sessions.length === 0 ? (
            <GlassCard className="p-6 text-center">
              {isToday(selectedDate) ? (
                <>
                  <Calendar size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
                  <p className="text-muted-foreground text-sm">No pickup activity yet today.</p>
                </>
              ) : isPast(endOfDay(selectedDate)) ? (
                <>
                  <XCircle size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
                  <p className="text-muted-foreground text-sm">No pickups recorded for this day.</p>
                </>
              ) : (
                <>
                  <Calendar size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
                  <p className="text-muted-foreground text-sm">No pickups scheduled yet.</p>
                </>
              )}
            </GlassCard>
          ) : (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">
                {format(selectedDate, "EEEE, MMMM d")}
              </h3>
              {selectedDay.sessions.map((s: any) => {
                const student = s.students as any;
                return (
                  <GlassCard key={s.id} className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
                      <Car size={18} className="text-brand-light" />
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground text-sm font-medium">{student?.name ?? "Unknown"}</p>
                      <p className="text-muted-foreground text-xs">{student?.grade ?? ""}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-medium px-2 py-1 rounded-full capitalize ${
                        s.status === "picked_up" ? "bg-brand/20 text-brand-light" :
                        s.status === "arrived" ? "bg-yellow-500/20 text-yellow-400" :
                        s.status === "on_my_way" ? "bg-blue-500/20 text-blue-400" :
                        "bg-foreground/10 text-muted-foreground"
                      }`}>
                        {s.status.replace(/_/g, " ")}
                      </span>
                      {s.started_at && (
                        <p className="text-muted-foreground text-[10px] mt-1">
                          {new Date(s.started_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}

          {/* Absence note */}
          <GlassCard className="p-4 border border-yellow-500/20 bg-yellow-500/5">
            <div className="flex items-start gap-3">
              <AlertTriangle size={16} className="text-brand-warn shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Need to report an absence?</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Send a message to your school admin via the Messages tab.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
      <div className="md:hidden"><BottomNav /></div>
    </div>
  );
}
