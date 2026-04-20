import { useState, useRef } from "react";
import { X, Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { createClient } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ParsedRow {
  student_name: string;
  grade: string;
  guardian_name: string;
  guardian_email: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  schoolId: string;
}

export function CSVImportDialog({ open, onClose, onSuccess, schoolId }: Props) {
  const supabase = createClient();
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    students: number;
    invitations: number;
  } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        toast.error("CSV must have a header row and at least one data row");
        return;
      }

      const header = lines[0]
        .toLowerCase()
        .split(",")
        .map((h) => h.trim());
      const nameIdx = header.findIndex(
        (h) => h.includes("student") && h.includes("name"),
      );
      const gradeIdx = header.findIndex((h) => h.includes("grade"));
      const gNameIdx = header.findIndex(
        (h) => h.includes("guardian") && h.includes("name"),
      );
      const gEmailIdx = header.findIndex(
        (h) => h.includes("guardian") && h.includes("email"),
      );

      if (nameIdx === -1) {
        toast.error('CSV must have a "student_name" column');
        return;
      }

      const parsed: ParsedRow[] = [];
      const errs: string[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        const studentName = cols[nameIdx] || "";
        if (!studentName) {
          errs.push(`Row ${i + 1}: missing student name`);
          continue;
        }
        parsed.push({
          student_name: studentName,
          grade: gradeIdx >= 0 ? cols[gradeIdx] || "" : "",
          guardian_name: gNameIdx >= 0 ? cols[gNameIdx] || "" : "",
          guardian_email: gEmailIdx >= 0 ? cols[gEmailIdx] || "" : "",
        });
      }
      setRows(parsed);
      setErrors(errs);
      setResult(null);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!rows.length || !schoolId) return;
    setImporting(true);
    let studentsCreated = 0;
    let invitationsSent = 0;

    try {
      for (const row of rows) {
        // Check duplicate student
        const { data: existing } = await supabase
          .from("students")
          .select("id")
          .eq("name", row.student_name)
          .eq("school_id", schoolId)
          .maybeSingle();
        let studentId: string;
        if (existing) {
          studentId = existing.id;
        } else {
          const { data: student, error } = await supabase
            .from("students")
            .insert({
              name: row.student_name,
              grade: row.grade || null,
              school_id: schoolId,
            })
            .select("id")
            .single();
          if (error) throw error;
          studentId = student.id;
          studentsCreated++;
        }

        if (row.guardian_email) {
          const email = row.guardian_email.toLowerCase();
          const { data: existingInv } = await supabase
            .from("invitations")
            .select("id, student_ids")
            .eq("email", email)
            .is("accepted_at", null)
            .maybeSingle();
          if (existingInv) {
            const ids = (existingInv.student_ids as string[]) || [];
            if (!ids.includes(studentId)) {
              await supabase
                .from("invitations")
                .update({ student_ids: [...ids, studentId] })
                .eq("id", existingInv.id);
            }
          } else {
            await supabase.from("invitations").insert({
              email,
              role: "parent" as const,
              school_id: schoolId,
              student_ids: [studentId],
            });
            invitationsSent++;
          }
        }
      }
      setResult({ students: studentsCreated, invitations: invitationsSent });
      toast.success(
        `Imported ${studentsCreated} students, ${invitationsSent} invitations created`,
      );
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setRows([]);
    setResult(null);
    setErrors([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-2xl p-6 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Import CSV</h2>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"
          >
            <X size={18} />
          </button>
        </div>

        {result ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle size={48} className="mx-auto text-brand" />
            <p className="text-foreground font-medium">Import Complete</p>
            <p className="text-sm text-muted-foreground">
              {result.students} students created, {result.invitations} parent
              invitations sent
            </p>
            <button
              onClick={handleClose}
              className="px-6 py-2 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80"
            >
              Done
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="space-y-4">
            <GlassCard className="p-6 text-center border-dashed border-2 border-foreground/10">
              <FileText
                size={36}
                className="mx-auto text-muted-foreground/40 mb-2"
              />
              <p className="text-sm text-muted-foreground mb-3">
                Upload a CSV file with columns:
              </p>
              <p className="text-xs text-muted-foreground font-mono bg-foreground/5 inline-block px-3 py-1 rounded-lg">
                student_name, grade, guardian_name, guardian_email
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".csv"
                onChange={handleFile}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="mt-4 px-6 py-2 rounded-xl bg-brand text-foreground text-sm font-medium flex items-center gap-2 mx-auto hover:bg-brand/80"
              >
                <Upload size={16} /> Choose File
              </button>
            </GlassCard>
          </div>
        ) : (
          <div className="space-y-4">
            {errors.length > 0 && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <div className="flex items-center gap-2 text-brand-danger text-sm font-medium mb-1">
                  <AlertCircle size={14} /> {errors.length} warning(s)
                </div>
                {errors.map((e, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {e}
                  </p>
                ))}
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {rows.length} rows ready to import
            </p>
            <div className="overflow-x-auto rounded-xl border border-foreground/10">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-foreground/10 bg-foreground/3">
                    <th className="text-left px-3 py-2 text-muted-foreground text-xs font-medium">
                      Student
                    </th>
                    <th className="text-left px-3 py-2 text-muted-foreground text-xs font-medium">
                      Grade
                    </th>
                    <th className="text-left px-3 py-2 text-muted-foreground text-xs font-medium">
                      Guardian
                    </th>
                    <th className="text-left px-3 py-2 text-muted-foreground text-xs font-medium">
                      Email
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 20).map((r, i) => (
                    <tr key={i} className="border-b border-foreground/5">
                      <td className="px-3 py-2 text-foreground">
                        {r.student_name}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {r.grade || "—"}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {r.guardian_name || "—"}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {r.guardian_email || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 20 && (
                <p className="text-xs text-muted-foreground text-center py-2">
                  ...and {rows.length - 20} more
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setRows([]);
                  setErrors([]);
                }}
                className="flex-1 h-10 rounded-xl border border-foreground/15 text-foreground/70 text-sm font-medium hover:border-brand transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={importing}
                className="flex-1 h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50"
              >
                {importing ? "Importing..." : `Import ${rows.length} Students`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
