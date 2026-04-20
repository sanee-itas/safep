import { useState, useEffect } from "react";
import { Plus, Edit3, Trash2, School, Eye, X, Users, FileText, BarChart3 } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { AddSchoolDialog } from "./AddSchoolDialog";
import { UserRosterTable } from "./UserRosterTable";
import { AuditLogTable } from "./AuditLogTable";
import { AnalyticsCards } from "./AnalyticsCards";
import { createClient } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type SchoolRow = Tables<"schools">;
type ViewTab = "users" | "audit" | "analytics";

export function SchoolsTab() {
  const supabase = createClient();
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolRow | null>(null);
  const [viewSchool, setViewSchool] = useState<SchoolRow | null>(null);
  const [viewTab, setViewTab] = useState<ViewTab>("users");

  const fetchSchools = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("schools").select("*").order("name");
    if (error) toast.error("Failed to load schools");
    setSchools(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchSchools(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this school? Students linked to it will be unlinked.")) return;
    const { error } = await supabase.from("schools").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("School deleted"); fetchSchools(); }
  };

  const viewTabs = [
    { id: "users" as const, label: "Users & Roster", icon: Users },
    { id: "audit" as const, label: "Audit Logs", icon: FileText },
    { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-foreground font-semibold">Schools</h2>
        <button
          onClick={() => { setEditing(null); setDialogOpen(true); }}
          className="px-4 py-2 rounded-lg bg-brand text-foreground text-sm font-medium flex items-center gap-2 hover:bg-brand/80 transition-colors"
        >
          <Plus size={16} /> Add School
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : schools.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <School size={48} className="mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground">No schools yet. Add one to get started.</p>
        </GlassCard>
      ) : (
        <div className="grid gap-3">
          {schools.map((s) => (
            <GlassCard key={s.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[s.code, s.address, s.district].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setViewSchool(s); setViewTab("users"); }}
                  className="p-1.5 rounded-lg hover:bg-brand/10 text-muted-foreground hover:text-brand transition-colors"
                  title="View school"
                >
                  <Eye size={14} />
                </button>
                <button
                  onClick={() => { setEditing(s); setDialogOpen(true); }}
                  className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors"
                  title="Edit school"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive transition-colors"
                  title="Delete school"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <AddSchoolDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={fetchSchools}
        school={editing}
      />

      {/* School detail panel */}
      {viewSchool && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-4xl h-screen bg-background border-l border-foreground/10 flex flex-col shadow-2xl">
            {/* Panel header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-foreground/10 bg-card/50 backdrop-blur-xl shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brand/20 flex items-center justify-center">
                  <School size={18} className="text-brand" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{viewSchool.name}</h2>
                  <p className="text-muted-foreground text-xs">
                    {[viewSchool.code, viewSchool.district].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewSchool(null)}
                className="p-2 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Panel tabs */}
            <div className="flex gap-1 px-6 border-b border-foreground/10 bg-card/30 shrink-0">
              {viewTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setViewTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${viewTab === tab.id ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  <tab.icon size={14} /> {tab.label}
                </button>
              ))}
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto p-6">
              {viewTab === "users" && <UserRosterTable schoolId={viewSchool.id} />}
              {viewTab === "audit" && <AuditLogTable schoolId={viewSchool.id} />}
              {viewTab === "analytics" && <AnalyticsCards schoolId={viewSchool.id} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
