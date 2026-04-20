"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Bell, Check, ChevronRight, Sparkles } from "lucide-react";
import { MobileFrame } from "@/components/MobileFrame";
import { OnboardingStep } from "@/components/OnboardingStep";
import { SchoolSearch } from "@/components/SchoolSearch";
import { useApp } from "@/lib/app-context";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import mascotBear from "@/public/assets/mascot-bear.png";
import mascotCat from "@/public/assets/mascot-cat.png";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

type SchoolRow = Tables<"schools">;
type StudentRow = Tables<"students">;

export default function OnboardingPage() {
  return (
    <MobileFrame>
      <OnboardingFlow />
    </MobileFrame>
  );
}

function OnboardingFlow() {
  const router = useRouter();
  const { setOnboardingComplete } = useApp();
  const { schoolId, user } = useAuth();
  const supabase = createClient();

  // If user already has a school_id from invitation, we skip the school search step
  const hasPreAssignedSchool = !!schoolId;

  // Dynamic steps: Welcome(1), [FindSchool(2)], LinkChildren, Preferences, Permissions, AllSet
  // If school pre-assigned: steps are 1,2,3,4,5 (total 5)
  // If no school: steps are 1,2,3,4,5,6 (total 6) where step 2 = find school
  const totalSteps = hasPreAssignedSchool ? 5 : 6;

  // Map logical step to what we render
  // hasPreAssignedSchool: 1=welcome, 2=linkChildren, 3=preferences, 4=permissions, 5=allSet
  // no school: 1=welcome, 2=findSchool, 3=linkChildren, 4=preferences, 5=permissions, 6=allSet
  const STEP_LINK_CHILDREN = hasPreAssignedSchool ? 2 : 3;
  const STEP_PREFERENCES = hasPreAssignedSchool ? 3 : 4;
  const STEP_PERMISSIONS = hasPreAssignedSchool ? 4 : 5;
  const STEP_COMPLETE = hasPreAssignedSchool ? 5 : 6;
  const STEP_FIND_SCHOOL = hasPreAssignedSchool ? -1 : 2; // -1 means skip

  const [step, setStep] = useState(1);
  const [school, setSchool] = useState<SchoolRow | null>(null);
  const [selectedChildren, setSelectedChildren] = useState<string[]>([]);
  const [studentsAtSchool, setStudentsAtSchool] = useState<StudentRow[]>([]);
  const [pickupMethod, setPickupMethod] = useState<"carline" | "walker">(
    "carline",
  );
  const [notifyOnReady, setNotifyOnReady] = useState(true);
  const [notifyOnPickup, setNotifyOnPickup] = useState(true);
  const [locationGranted, setLocationGranted] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);
  const [saving, setSaving] = useState(false);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => s - 1);

  // Auto-fetch pre-assigned school
  useEffect(() => {
    if (hasPreAssignedSchool && schoolId) {
      supabase
        .from("schools")
        .select("*")
        .eq("id", schoolId)
        .single()
        .then(({ data }) => {
          if (data) setSchool(data);
        });
    }
  }, [hasPreAssignedSchool, schoolId]);

  // Fetch students when school is set
  useEffect(() => {
    if (!school) {
      setStudentsAtSchool([]);
      return;
    }
    supabase
      .from("students")
      .select("*")
      .eq("school_id", school.id)
      .order("name")
      .then(({ data }) => setStudentsAtSchool(data ?? []));
  }, [school]);

  const toggleChild = (id: string) => {
    setSelectedChildren((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleLinkChildren = async () => {
    if (!user || selectedChildren.length === 0) return;
    setSaving(true);
    try {
      // Insert into student_guardians
      const rows = selectedChildren.map((studentId) => ({
        student_id: studentId,
        guardian_id: user.id,
      }));
      await supabase
        .from("student_guardians")
        .upsert(rows, { onConflict: "student_id,guardian_id" });
      next();
    } catch (e) {
      console.error("Failed to link children", e);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = () => {
    setOnboardingComplete(true);
    if (typeof window !== "undefined") {
      localStorage.removeItem("onboarding_step");
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-full bg-background">
      {step === 1 && (
        <WelcomeStep onStart={next} hasSchool={hasPreAssignedSchool} />
      )}

      {step === STEP_FIND_SCHOOL && (
        <OnboardingStep
          step={2}
          totalSteps={totalSteps}
          title="Find Your School"
          subtitle="Search by name or enter your school code"
          onBack={back}
        >
          <SchoolSearch selectedSchool={school} onSelect={setSchool} />
          <div className="mt-6">
            <Button
              onClick={next}
              disabled={!school}
              className="w-full h-12 rounded-xl btn-shimmer text-primary-foreground font-semibold text-sm"
            >
              Continue
              <ChevronRight size={16} />
            </Button>
          </div>
        </OnboardingStep>
      )}

      {step === STEP_LINK_CHILDREN && (
        <OnboardingStep
          step={STEP_LINK_CHILDREN}
          totalSteps={totalSteps}
          title="Link Your Children"
          subtitle={`Students at ${school?.name ?? "your school"}`}
          onBack={step > 1 ? back : undefined}
        >
          <div className="space-y-2 mb-4">
            {studentsAtSchool.map((student) => (
              <ChildRow
                key={student.id}
                student={student}
                selected={selectedChildren.includes(student.id)}
                onToggle={() => toggleChild(student.id)}
              />
            ))}
            {studentsAtSchool.length === 0 && (
              <div className="text-center py-8">
                <p className="text-text-secondary text-sm">
                  No students found for this school.
                </p>
                <button className="text-brand text-sm mt-2 underline">
                  Request access for a child
                </button>
              </div>
            )}
          </div>
          <Button
            onClick={handleLinkChildren}
            disabled={selectedChildren.length === 0 || saving}
            className="w-full h-12 rounded-xl btn-shimmer text-primary-foreground font-semibold text-sm"
          >
            {saving
              ? "Saving..."
              : `Continue with ${selectedChildren.length} ${selectedChildren.length === 1 ? "child" : "children"}`}
            <ChevronRight size={16} />
          </Button>
        </OnboardingStep>
      )}

      {step === STEP_PREFERENCES && (
        <OnboardingStep
          step={STEP_PREFERENCES}
          totalSteps={totalSteps}
          title="Pickup Preferences"
          subtitle="Set your default pickup options"
          onBack={back}
        >
          <div className="space-y-5">
            <div>
              <p className="text-foreground text-sm font-medium mb-2">
                Pickup method
              </p>
              <div className="flex gap-2">
                {(["carline", "walker"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPickupMethod(m)}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium btn-press transition-all ${
                      pickupMethod === m
                        ? "bg-brand/20 text-brand border border-brand/30"
                        : "bg-foreground/5 text-muted-foreground border border-transparent"
                    }`}
                  >
                    {m === "carline" ? "🚗 Car Line" : "🚶 Walker"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-foreground text-sm font-medium">
                Notifications
              </p>
              <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-foreground/5">
                <span className="text-foreground/80 text-sm">
                  Child ready for pickup
                </span>
                <Switch
                  checked={notifyOnReady}
                  onCheckedChange={setNotifyOnReady}
                />
              </div>
              <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-foreground/5">
                <span className="text-foreground/80 text-sm">
                  Pickup confirmed
                </span>
                <Switch
                  checked={notifyOnPickup}
                  onCheckedChange={setNotifyOnPickup}
                />
              </div>
            </div>
          </div>
          <div className="mt-6">
            <Button
              onClick={next}
              className="w-full h-12 rounded-xl btn-shimmer text-primary-foreground font-semibold text-sm"
            >
              Continue <ChevronRight size={16} />
            </Button>
          </div>
        </OnboardingStep>
      )}

      {step === STEP_PERMISSIONS && (
        <OnboardingStep
          step={STEP_PERMISSIONS}
          totalSteps={totalSteps}
          title="Enable Permissions"
          subtitle="These help us prepare your child faster"
          onBack={back}
        >
          <div className="space-y-4">
            <PermissionCard
              icon={MapPin}
              title="Location Access"
              description="We use your location to notify the school when you're nearby, so your child is ready when you arrive."
              granted={locationGranted}
              onGrant={() => setLocationGranted(true)}
            />
            <PermissionCard
              icon={Bell}
              title="Push Notifications"
              description="Get instant alerts when your child is ready for pickup or when there are schedule changes."
              granted={notifGranted}
              onGrant={() => setNotifGranted(true)}
            />
          </div>
          <div className="mt-6 space-y-3">
            <Button
              onClick={next}
              className="w-full h-12 rounded-xl btn-shimmer text-primary-foreground font-semibold text-sm"
            >
              Continue <ChevronRight size={16} />
            </Button>
            <button
              onClick={next}
              className="w-full text-text-secondary text-xs py-2"
            >
              Skip for now
            </button>
          </div>
        </OnboardingStep>
      )}

      {step === STEP_COMPLETE && (
        <OnboardingStep
          step={STEP_COMPLETE}
          totalSteps={totalSteps}
          title="You're All Set! 🎉"
          showBack={false}
        >
          <CompleteStep
            school={school}
            childCount={selectedChildren.length}
            roster={studentsAtSchool.filter((s) =>
              selectedChildren.includes(s.id),
            )}
            onComplete={handleComplete}
          />
        </OnboardingStep>
      )}
    </div>
  );
}

/* ========== Sub-components ========== */

function WelcomeStep({
  onStart,
  hasSchool,
}: {
  onStart: () => void;
  hasSchool: boolean;
}) {
  const steps = hasSchool
    ? [
        {
          emoji: "👧",
          title: "Link your children",
          desc: "Select your kids from the school roster",
        },
        {
          emoji: "⚙️",
          title: "Set preferences",
          desc: "Choose pickup method & notifications",
        },
        {
          emoji: "📍",
          title: "Enable permissions",
          desc: "Location & push notifications",
        },
      ]
    : [
        {
          emoji: "🏫",
          title: "Find your school",
          desc: "Search or enter your school code",
        },
        {
          emoji: "👧",
          title: "Link your children",
          desc: "Select your kids from the school roster",
        },
        {
          emoji: "⚙️",
          title: "Set preferences",
          desc: "Choose pickup method & notifications",
        },
      ];

  return (
    <div className="flex flex-col min-h-full animate-fade-up">
      <div className="relative gradient-hero px-8 pt-16 pb-20 text-center overflow-hidden">
        <div className="absolute top-6 left-6 w-24 h-24 rounded-full bg-primary-foreground/5 blur-xl" />
        <div className="absolute bottom-10 right-4 w-32 h-32 rounded-full bg-primary-foreground/5 blur-2xl" />
        <div className="absolute top-12 right-10 w-16 h-16 rounded-full bg-brand-light/10 blur-lg" />

        <div className="relative z-10">
          <img
            src={mascotBear.src}
            alt=""
            className="w-24 h-24 object-contain mx-auto mb-4 animate-float drop-shadow-lg"
          />
          <h1 className="text-3xl font-bold text-primary-foreground mb-2 font-display">
            SafePickup
          </h1>
          <p className="text-primary-foreground/80 text-sm">
            Fast, safe school pickup in seconds
          </p>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 400 40"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 40V20C100 0 200 35 400 15V40H0Z"
            fill="var(--background)"
          />
        </svg>
      </div>

      <div className="flex-1 flex flex-col justify-between px-8 pb-8 pt-4">
        <div className="space-y-4">
          {steps.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-3 rounded-xl bg-foreground/5 animate-fade-up"
              style={{ animationDelay: `${0.1 + i * 0.1}s` }}
            >
              <span className="text-2xl">{item.emoji}</span>
              <div>
                <p className="text-foreground text-sm font-semibold">
                  {item.title}
                </p>
                <p className="text-text-tertiary text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          <Button
            onClick={onStart}
            className="w-full h-14 rounded-xl btn-shimmer text-primary-foreground font-semibold text-base"
          >
            <Sparkles size={18} />
            Get Started
            <ChevronRight size={18} />
          </Button>
          <p className="text-text-tertiary text-[11px] text-center">
            Set up in under 2 minutes
          </p>
        </div>
      </div>
    </div>
  );
}

function ChildRow({
  student,
  selected,
  onToggle,
}: {
  student: StudentRow;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center gap-3 p-4 rounded-xl btn-press transition-all ${
        selected
          ? "bg-brand/15 border border-brand/30"
          : "bg-foreground/5 border border-transparent"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold ${
          selected ? "bg-brand/20 text-brand" : "bg-muted text-muted-foreground"
        }`}
      >
        {student.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)}
      </div>
      <div className="flex-1 text-left">
        <p className="text-foreground text-sm font-medium">{student.name}</p>
        <p className="text-text-tertiary text-xs">{student.grade}</p>
      </div>
      <Checkbox checked={selected} className="pointer-events-none" />
    </button>
  );
}

function PermissionCard({
  icon: Icon,
  title,
  description,
  granted,
  onGrant,
}: {
  icon: typeof MapPin;
  title: string;
  description: string;
  granted: boolean;
  onGrant: () => void;
}) {
  return (
    <div
      className={`p-4 rounded-xl border transition-all ${granted ? "bg-brand/10 border-brand/20" : "bg-foreground/5 border-transparent"}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${granted ? "bg-brand/20" : "bg-muted"}`}
        >
          <Icon
            size={18}
            className={granted ? "text-brand" : "text-muted-foreground"}
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-foreground text-sm font-medium">{title}</p>
            {granted && <Check size={14} className="text-brand" />}
          </div>
          <p className="text-text-tertiary text-xs mt-1">{description}</p>
        </div>
      </div>
      {!granted && (
        <Button
          onClick={onGrant}
          variant="outline"
          className="w-full mt-3 h-10 rounded-xl text-sm text-foreground"
        >
          Allow {title}
        </Button>
      )}
    </div>
  );
}

function CompleteStep({
  school,
  childCount,
  roster,
  onComplete,
}: {
  school: SchoolRow | null;
  childCount: number;
  roster: StudentRow[];
  onComplete: () => void;
}) {
  return (
    <div className="space-y-6 animate-scale-in">
      <div className="text-center">
        <img
          src={mascotCat.src}
          alt=""
          className="w-20 h-20 object-contain mx-auto mb-3 animate-float"
        />
        <div className="w-16 h-16 rounded-full bg-brand/20 flex items-center justify-center mx-auto mb-3">
          <Check size={36} className="text-brand" />
        </div>
        <p className="text-text-secondary text-sm">
          Your account is ready to use.
        </p>
      </div>

      <div className="bg-foreground/5 rounded-xl p-4 space-y-3">
        <div className="flex justify-between">
          <span className="text-text-secondary text-xs">School</span>
          <span className="text-foreground text-xs font-medium">
            {school?.name}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary text-xs">Children linked</span>
          <span className="text-foreground text-xs font-medium">
            {childCount}
          </span>
        </div>
        {roster.map((child) => (
          <div key={child.id} className="flex items-center gap-2 pl-2">
            <div className="w-6 h-6 rounded-full bg-brand/15 flex items-center justify-center text-[8px] font-semibold text-brand">
              {child.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <span className="text-foreground/80 text-xs">
              {child.name} — {child.grade || "N/A"}
            </span>
          </div>
        ))}
      </div>

      <Button
        onClick={onComplete}
        className="w-full h-14 rounded-xl btn-shimmer text-primary-foreground font-semibold text-base"
      >
        Go to Dashboard
        <ChevronRight size={18} />
      </Button>
    </div>
  );
}
