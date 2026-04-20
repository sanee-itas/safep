"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { createClient } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  school?: {
    id: string;
    name: string;
    code: string | null;
    address: string | null;
    district: string | null;
  } | null;
}

export function AddSchoolDialog({ open, onClose, onSuccess, school }: Props) {
  const supabase = createClient();
  const [name, setName] = useState(school?.name ?? "");
  const [code, setCode] = useState(school?.code ?? "");
  const [address, setAddress] = useState(school?.address ?? "");
  const [district, setDistrict] = useState(school?.district ?? "");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("School name is required");
      return;
    }
    setLoading(true);
    try {
      if (school) {
        const { error } = await supabase
          .from("schools")
          .update({
            name: name.trim(),
            code: code.trim() || null,
            address: address.trim() || null,
            district: district.trim() || null,
          })
          .eq("id", school.id);
        if (error) throw error;
        toast.success("School updated");
      } else {
        const { error } = await supabase
          .from("schools")
          .insert({
            name: name.trim(),
            code: code.trim() || null,
            address: address.trim() || null,
            district: district.trim() || null,
          });
        if (error) throw error;
        toast.success("School added");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to save school");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-card border border-foreground/10 rounded-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {school ? "Edit School" : "Add School"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Code
            </label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. RES-001"
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              District
            </label>
            <input
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50"
          >
            {loading ? "Saving..." : school ? "Update School" : "Add School"}
          </button>
        </form>
      </div>
    </div>
  );
}
