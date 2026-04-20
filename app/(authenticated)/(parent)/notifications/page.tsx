"use client";
import { useState, useEffect } from "react";
import { Car, MessageCircle, TriangleAlert, CheckCheck, Trash2, Bell } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { GlassCard } from "@/components/GlassCard";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import { toast } from "sonner";

type NotifType = "pickup" | "message" | "alert" | "temp_pickup" | "system";

interface Notification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

const filterOptions = ["All", "Pickup", "Messages", "Alerts"] as const;

const typeIcons = {
  pickup: Car,
  message: MessageCircle,
  alert: TriangleAlert,
  temp_pickup: TriangleAlert,
  system: Bell,
};

const typeColors: Record<string, string> = {
  pickup: "bg-brand/20 text-brand-light",
  message: "bg-brand-accent/20 text-brand-accent",
  alert: "bg-yellow-500/20 text-brand-warn",
  temp_pickup: "bg-yellow-500/20 text-brand-warn",
  system: "bg-foreground/10 text-foreground/60",
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function groupDate(dateStr: string): "Today" | "Yesterday" | "Earlier" {
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return "Earlier";
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [filter, setFilter] = useState<(typeof filterOptions)[number]>("All");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        setNotifications((data ?? []) as Notification[]);
        setLoading(false);
      });

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setNotifications(prev => [payload.new as Notification, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const deleteNotification = async (id: string) => {
    await supabase.from("notifications").delete().eq("id", id);
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast("Notification removed");
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered = notifications.filter(n => {
    if (filter === "Pickup") return n.type === "pickup";
    if (filter === "Messages") return n.type === "message";
    if (filter === "Alerts") return n.type === "alert" || n.type === "system";
    return true;
  });

  const groups = ["Today", "Yesterday", "Earlier"] as const;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-brand" />
            <h1 className="font-semibold text-foreground text-lg">Notifications</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-brand/20 text-brand text-xs font-medium">
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1.5 text-brand text-sm font-medium hover:text-brand/80 transition-colors">
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${filter === f ? "bg-brand text-foreground" : "border border-foreground/15 text-foreground/60 hover:border-brand hover:text-brand"}`}>
              {f}
            </button>
          ))}
        </div>

        <div className="max-w-2xl space-y-6">
          {loading ? (
            <div className="text-center py-16 text-muted-foreground text-sm">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Bell size={48} className="mx-auto mb-3 opacity-20" />
              <p>You're all caught up!</p>
            </div>
          ) : (
            groups.map(group => {
              const items = filtered.filter(n => groupDate(n.created_at) === group);
              if (!items.length) return null;
              return (
                <div key={group}>
                  <h3 className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-3">{group}</h3>
                  <div className="space-y-2">
                    {items.map(n => {
                      const Icon = typeIcons[n.type] ?? Bell;
                      return (
                        <GlassCard key={n.id}
                          className={`p-4 flex items-start gap-3 cursor-pointer group ${!n.read ? "border-l-2 border-l-brand" : ""}`}
                          onClick={() => markRead(n.id)}>
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${typeColors[n.type] ?? typeColors.system}`}>
                            <Icon size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            {n.title && (
                              <p className={`text-xs font-semibold mb-0.5 ${n.read ? "text-foreground/50" : "text-foreground"}`}>{n.title}</p>
                            )}
                            <p className={`text-sm ${n.read ? "text-foreground/70" : "text-foreground font-medium"}`}>{n.body}</p>
                            <p className="text-muted-foreground text-[10px] mt-1">{timeAgo(n.created_at)}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {!n.read && <span className="w-2 h-2 rounded-full bg-brand mt-2" />}
                            <button onClick={e => { e.stopPropagation(); deleteNotification(n.id); }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-destructive/10 text-foreground/30 hover:text-destructive">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </GlassCard>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      <div className="md:hidden"><BottomNav /></div>
    </div>
  );
}
