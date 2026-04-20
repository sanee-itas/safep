import { useState, useEffect } from "react";
import { Search, School, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { createClient } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type SchoolRow = Tables<"schools">;

interface SchoolSearchProps {
  selectedSchool: SchoolRow | null;
  onSelect: (school: SchoolRow) => void;
}

export function SchoolSearch({ selectedSchool, onSelect }: SchoolSearchProps) {
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [mode, setMode] = useState<"search" | "code">("search");
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("schools")
      .select("*")
      .order("name")
      .then(({ data }) => {
        setSchools(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered =
    query.length > 0
      ? schools.filter(
          (s) =>
            s.name.toLowerCase().includes(query.toLowerCase()) ||
            (s.district || "").toLowerCase().includes(query.toLowerCase()),
        )
      : schools;

  const handleCodeSubmit = () => {
    const found = schools.find(
      (s) => (s.code || "").toLowerCase() === codeInput.trim().toLowerCase(),
    );
    if (found) onSelect(found);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setMode("search")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium btn-press transition-all ${
            mode === "search"
              ? "bg-brand/20 text-brand border border-brand/30"
              : "bg-foreground/5 text-muted-foreground border border-transparent"
          }`}
        >
          Search by Name
        </button>
        <button
          onClick={() => setMode("code")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium btn-press transition-all ${
            mode === "code"
              ? "bg-brand/20 text-brand border border-brand/30"
              : "bg-foreground/5 text-muted-foreground border border-transparent"
          }`}
        >
          Enter Code
        </button>
      </div>

      {mode === "search" ? (
        <>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Search school name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-foreground/5 border-foreground/10 text-sm"
            />
          </div>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Loading schools...
            </div>
          ) : (
            <div className="space-y-2 max-h-[280px] overflow-y-auto no-scrollbar">
              {filtered.map((school) => {
                const isSelected = selectedSchool?.id === school.id;
                return (
                  <button
                    key={school.id}
                    onClick={() => onSelect(school)}
                    className={`w-full text-left p-4 rounded-xl btn-press transition-all flex items-start gap-3 ${
                      isSelected
                        ? "bg-brand/15 border border-brand/30"
                        : "bg-foreground/5 border border-transparent hover:bg-foreground/8"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-brand/20" : "bg-muted"
                      }`}
                    >
                      <School
                        size={18}
                        className={
                          isSelected ? "text-brand" : "text-muted-foreground"
                        }
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {school.name}
                      </p>
                      {school.address && (
                        <p className="text-text-secondary text-xs mt-0.5">
                          {school.address}
                        </p>
                      )}
                      {school.district && (
                        <p className="text-text-secondary text-[10px] mt-0.5">
                          {school.district}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-brand flex items-center justify-center shrink-0 mt-1">
                        <Check size={14} className="text-primary-foreground" />
                      </div>
                    )}
                  </button>
                );
              })}
              {filtered.length === 0 && !loading && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No schools found
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-text-secondary text-xs">
            Enter the school code from your invitation letter or email.
          </p>
          <Input
            placeholder="e.g. RSE-2024"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleCodeSubmit()}
            className="h-14 rounded-xl bg-foreground/5 border-foreground/10 text-center text-lg font-mono tracking-widest"
          />
          {codeInput.length > 0 &&
            !schools.find(
              (s) =>
                (s.code || "").toLowerCase() === codeInput.trim().toLowerCase(),
            ) && (
              <p className="text-brand-danger text-xs text-center">
                No school found with that code. Please check your invitation.
              </p>
            )}
        </div>
      )}
    </div>
  );
}
