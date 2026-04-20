"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Settings,
  FileText,
  BarChart3,
  Shield,
  Bell,
  MapPin,
  Clock,
  ToggleLeft,
  ToggleRight,
  LogOut,
  MessageCircle,
  Mail,
  Copy,
  Check,
  UserPlus,
  Pencil,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import { useLoading } from "@/lib/loading-context";
import { GlassCard } from "@/components/GlassCard";
import { UserRosterTable } from "@/components/UserRosterTable";
import { AuditLogTable } from "@/components/AuditLogTable";
import { AnalyticsCards } from "@/components/AnalyticsCards";
import { InviteUserDialog } from "@/components/InviteUserDialog";
import { updateInvitationEmail } from "@/lib/actions/update-invitation-email";
import { LaneManager } from "@/components/LaneManager";

const tabs = [
  { id: "users", label: "Users & Roster", icon: Users },
  { id: "invitations", label: "Invitations", icon: UserPlus },
  { id: "config", label: "Configuration", icon: Settings },
  { id: "audit", label: "Audit Logs", icon: FileText },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "messages", label: "Messages", icon: MessageCircle },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function SchoolAdminPage() {
  const [activeTab, setActiveTab] = useState<TabId>(
    (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null) as TabId ?? 'users'
  );
  const { signOut, role, schoolId } = useAuth();
  const router = useRouter();

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    router.replace(tab === 'users' ? '/school-admin' : `/school-admin?tab=${tab}`, { scroll: false });
  };
  const { setLoading } = useLoading();
  const [schoolName, setSchoolName] = useState("");
  const supabase = createClient();

  // Guard: only school admins
  useEffect(() => {
    if (role && role !== "admin") {
      router.replace(role === "superadmin" ? "/admin-portal" : "/dashboard");
    }
  }, [role, router]);

  // Fetch school name
  useEffect(() => {
    if (schoolId) {
      setLoading(true);
      supabase
        .from("schools")
        .select("name")
        .eq("id", schoolId)
        .single()
        .then(({ data }) => {
          if (data) setSchoolName(data.name);
          setLoading(false);
        });
    }
  }, [schoolId]);

  if (!schoolId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">
          No school assigned. Contact a superadmin.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-cta flex items-center justify-center">
              <Shield size={22} className="text-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-lg">
                {schoolName || "School Admin"}
              </h1>
              <p className="text-muted-foreground text-xs">
                Administration Portal
              </p>
            </div>
          </div>
          <button onClick={() => signOut()}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="border-b border-foreground/10 bg-card/30 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex gap-1 min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-1.5 px-3 md:px-4 py-3 text-xs md:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              <tab.icon size={14} className="md:w-4 md:h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 overflow-x-auto">
        {activeTab === "users" && <UserRosterTable schoolId={schoolId} onMessageUser={(userId) => router.push(`/school-admin/messages?userId=${userId}`)} />}
        {activeTab === "invitations" && <InvitationsTab schoolId={schoolId} />}
        {activeTab === "config" && <SchoolConfigTab schoolId={schoolId} />}
        {activeTab === "audit" && <AuditLogTable schoolId={schoolId} />}
        {activeTab === "analytics" && <AnalyticsCards schoolId={schoolId} />}
        {activeTab === "messages" && (
          <div className="-mx-4 md:-mx-6 -my-4 md:-my-6">
            <Link href="/school-admin/messages" className="block">
              <div className="p-6 text-center text-muted-foreground">
                <MessageCircle size={32} className="mx-auto mb-2 text-brand opacity-60" />
                <p className="text-sm">Open full messaging view</p>
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function InvitationsTab({ schoolId }: { schoolId: string }) {
  const supabase = createClient();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [editInv, setEditInv] = useState<any | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const fetchInvitations = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('invitations')
      .select('*')
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });
    setInvitations(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchInvitations(); }, [schoolId]);

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleEditEmail = async () => {
    if (!editInv || !editEmail.trim()) return;
    setEditLoading(true);
    const res = await updateInvitationEmail(editInv.id, editEmail, window.location.origin);
    setEditLoading(false);
    if ('error' in res) { alert(res.error); return; }
    setEditInv(null);
    fetchInvitations();
  };

  const roleColor: Record<string, string> = {
    admin: 'bg-purple-500/15 text-purple-400',
    teacher: 'bg-blue-500/15 text-blue-400',
    parent: 'bg-brand/15 text-brand',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Invitations</h2>
          <p className="text-muted-foreground text-xs mt-0.5">Manage pending and accepted invitations</p>
        </div>
        <button onClick={() => setInviteOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors">
          <UserPlus size={16} /> Invite User
        </button>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-sm py-8 text-center">Loading...</p>
      ) : invitations.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <Mail size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
          <p className="text-muted-foreground text-sm">No invitations yet</p>
        </GlassCard>
      ) : (
        <div className="space-y-2">
          {invitations.map(inv => (
            <GlassCard key={inv.id} className="p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-foreground text-sm font-medium truncate">{inv.email}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColor[inv.role] ?? 'bg-foreground/10 text-foreground/60'}`}>
                    {inv.role}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    inv.accepted_at ? 'bg-brand/15 text-brand' : 'bg-yellow-500/15 text-yellow-400'
                  }`}>
                    {inv.accepted_at ? 'Accepted' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  {inv.phone && <p className="text-muted-foreground text-xs">{inv.phone}</p>}
                  {inv.grade && <p className="text-muted-foreground text-xs">Grade: {inv.grade}</p>}
                  <p className="text-muted-foreground text-xs">{new Date(inv.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              {inv.school_user_id && (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-sm text-brand font-semibold">{inv.school_user_id}</span>
                  <button onClick={() => copyId(inv.school_user_id)}
                    className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors">
                    {copied === inv.school_user_id ? <Check size={14} className="text-brand" /> : <Copy size={14} />}
                  </button>
                  {!inv.accepted_at && (
                    <button onClick={() => { setEditInv(inv); setEditEmail(inv.email); }}
                      className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors" title="Edit email">
                      <Pencil size={14} />
                    </button>
                  )}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {editInv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Edit Email</h3>
              <button onClick={() => setEditInv(null)} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><X size={16} /></button>
            </div>
            <p className="text-muted-foreground text-xs">Update the email for this pending invitation. A new invite email will be sent to the updated address.</p>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={editEmail}
                onChange={e => setEditEmail(e.target.value.toLowerCase())}
                placeholder="new@email.com"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button onClick={handleEditEmail} disabled={editLoading || !editEmail.trim() || editEmail.trim() === editInv.email}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {editLoading ? 'Saving...' : 'Save & Resend'}
              </button>
              <button onClick={() => setEditInv(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      <InviteUserDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSuccess={() => { setInviteOpen(false); fetchInvitations(); }}
        lockedSchoolId={schoolId}
      />
    </div>
  );
}

function SchoolConfigTab({ schoolId }: { schoolId: string }) {
  const [features, setFeatures] = useState({
    geofence: true, walkerMode: true, guestPass: true, qrFallback: false, smsFallback: true,
  });
  const toggleFeature = (key: keyof typeof features) =>
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Clock size={18} /> Pickup Hours</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Regular Dismissal</label>
            <input type="time" defaultValue="15:00" className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand w-full" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Early Release</label>
            <input type="time" defaultValue="12:30" className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand w-full" />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><MapPin size={18} /> Lane Management</h3>
        <LaneManager schoolId={schoolId} />
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Settings size={18} /> Feature Toggles</h3>
        <div className="space-y-3">
          {[
            { key: 'geofence' as const, label: 'Geofencing', desc: 'Auto-detect parent arrival via GPS' },
            { key: 'walkerMode' as const, label: 'Walker Mode', desc: 'Allow walk-up pickup option' },
            { key: 'guestPass' as const, label: 'Guest Passes', desc: 'Enable temporary pickup authorization' },
            { key: 'qrFallback' as const, label: 'QR Code Fallback', desc: 'Use QR codes when biometrics fail' },
            { key: 'smsFallback' as const, label: 'SMS Fallback', desc: 'Send SMS when push notifications fail' },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between p-3 rounded-xl bg-foreground/3 border border-foreground/5">
              <div>
                <p className="text-sm font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
              <button onClick={() => toggleFeature(f.key)}>
                {features[f.key] ? <ToggleRight size={28} className="text-brand" /> : <ToggleLeft size={28} className="text-foreground/30" />}
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Bell size={18} /> Notification Preferences</h3>
        <div className="space-y-3">
          {['Push Notifications', 'SMS Alerts', 'Email Summaries'].map(pref => (
            <div key={pref} className="flex items-center justify-between p-3 rounded-xl bg-foreground/3 border border-foreground/5">
              <p className="text-sm font-medium text-foreground">{pref}</p>
              <ToggleRight size={28} className="text-brand" />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
