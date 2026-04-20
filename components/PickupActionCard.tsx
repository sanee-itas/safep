import { useState } from "react";
import { Navigation, MapPin, Check, QrCode, Clock } from "lucide-react";
import Link from "next/link";
import { GlassCard } from "./GlassCard";
import { StatusBadge } from "./StatusBadge";
import { useApp } from "@/lib/app-context";
import { mockChildren, type PickupStatus } from "@/lib/mock-data";

export function PickupActionCard() {
  const { activeChild, getChildStatus, startPickup, arrivePickup } = useApp();
  const [showConfirm, setShowConfirm] = useState(false);

  // "All" mode: show all children
  if (activeChild === -1) {
    return <AllChildrenPickupCard />;
  }

  const child =
    mockChildren.find((c) => c.id === activeChild) ?? mockChildren[0];
  const status = getChildStatus(child.id);

  const handleOnMyWay = () => {
    startPickup(child.id);
    setShowConfirm(true);
    setTimeout(() => setShowConfirm(false), 2000);
  };

  const handleImHere = () => {
    arrivePickup(child.id);
  };

  return (
    <GlassCard
      className="p-5 mb-5 animate-fade-up-1 overflow-hidden relative"
      glow
    >
      {/* Confirmation overlay */}
      {showConfirm && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-brand/90 rounded-2xl animate-scale-in">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-foreground/20 flex items-center justify-center mx-auto mb-3">
              <Check size={28} className="text-foreground" />
            </div>
            <p className="font-semibold text-foreground text-lg">
              On Your Way!
            </p>
            <p className="text-foreground/80 text-sm mt-1">
              School has been notified
            </p>
          </div>
        </div>
      )}

      {/* Status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="status-dot animate-pulse-dot" />
          <span className="text-brand-light text-xs font-medium">
            School in Session
          </span>
        </div>
        <StatusBadge status={status} size="sm" pulse />
      </div>

      {/* Child info */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-12 h-12 rounded-full bg-brand/20 flex items-center justify-center text-sm font-semibold text-brand-light">
          {child.avatar}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-base">
            {child.name}
          </h3>
          <p className="text-text-secondary text-xs">
            {child.grade} · {child.school}
          </p>
        </div>
        <Link
          href="/pickup"
          className="w-9 h-9 rounded-lg bg-foreground/5 flex items-center justify-center btn-press"
        >
          <QrCode size={18} className="text-foreground/60" />
        </Link>
      </div>

      {/* Status progress bar */}
      <PickupProgressBar status={status} />

      {/* CTA */}
      <div className="mt-5">
        {status === "not_started" && (
          <button
            onClick={handleOnMyWay}
            className="w-full py-4 rounded-xl font-semibold text-base btn-shimmer text-foreground text-center btn-press flex items-center justify-center gap-2"
          >
            <Navigation size={20} />
            I'm On My Way
          </button>
        )}

        {status === "on_my_way" && (
          <button
            onClick={handleImHere}
            className="w-full py-4 rounded-xl font-semibold text-base bg-yellow-500 text-foreground text-center btn-press flex items-center justify-center gap-2"
          >
            <MapPin size={20} />
            I'm Here
          </button>
        )}

        {status === "arrived" && (
          <div className="text-center py-3">
            <div className="flex items-center justify-center gap-2 text-brand-warn">
              <Clock size={16} className="animate-pulse" />
              <span className="font-medium text-sm">
                Waiting for staff to prepare {child.name.split(" ")[0]}...
              </span>
            </div>
          </div>
        )}

        {status === "being_prepared" && (
          <div className="text-center py-3">
            <div className="flex items-center justify-center gap-2 text-brand-accent">
              <span className="font-medium text-sm">
                {child.name.split(" ")[0]} is being brought to you!
              </span>
            </div>
          </div>
        )}

        {status === "picked_up" && (
          <div className="text-center py-3">
            <div className="flex items-center justify-center gap-2 text-brand-light">
              <Check size={16} />
              <span className="font-medium text-sm">Pickup complete ✓</span>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

function PickupProgressBar({ status }: { status: PickupStatus }) {
  const steps: { key: PickupStatus; label: string }[] = [
    { key: "on_my_way", label: "On My Way" },
    { key: "arrived", label: "Arrived" },
    { key: "being_prepared", label: "Preparing" },
    { key: "picked_up", label: "Picked Up" },
  ];

  const statusOrder: PickupStatus[] = [
    "not_started",
    "on_my_way",
    "arrived",
    "being_prepared",
    "picked_up",
  ];
  const currentIdx = statusOrder.indexOf(status);

  if (status === "not_started") return null;

  return (
    <div className="flex items-center gap-1">
      {steps.map((step, i) => {
        const stepIdx = statusOrder.indexOf(step.key);
        const isActive = currentIdx >= stepIdx;
        const isCurrent = status === step.key;
        return (
          <div key={step.key} className="flex-1 text-center">
            <div
              className={`h-1.5 rounded-full mb-1 transition-all duration-500 ${
                isActive
                  ? isCurrent
                    ? "bg-brand animate-pulse"
                    : "bg-brand"
                  : "bg-foreground/10"
              }`}
            />
            <span
              className={`text-[9px] font-medium ${isActive ? "text-foreground" : "text-foreground/30"}`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AllChildrenPickupCard() {
  const { getChildStatus, startPickup } = useApp();

  const handleStartAll = () => {
    mockChildren.forEach((c) => startPickup(c.id));
  };

  const allNotStarted = mockChildren.every(
    (c) => getChildStatus(c.id) === "not_started",
  );

  return (
    <GlassCard
      className="p-5 mb-5 animate-fade-up-1 overflow-hidden relative"
      glow
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="status-dot animate-pulse-dot" />
          <span className="text-brand-light text-xs font-medium">
            All Children
          </span>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {mockChildren.map((child) => {
          const status = getChildStatus(child.id);
          return (
            <div key={child.id} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center text-xs font-semibold text-brand-light">
                {child.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-sm font-medium truncate">
                  {child.name}
                </p>
                <p className="text-text-secondary text-[11px]">
                  {child.grade} · {child.school}
                </p>
              </div>
              <StatusBadge status={status} size="sm" />
            </div>
          );
        })}
      </div>

      {allNotStarted && (
        <button
          onClick={handleStartAll}
          className="w-full py-4 rounded-xl font-semibold text-base btn-shimmer text-foreground text-center btn-press flex items-center justify-center gap-2"
        >
          <Navigation size={20} />
          I'm On My Way (All)
        </button>
      )}
    </GlassCard>
  );
}
