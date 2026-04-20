"use client";

import { Sun, Moon } from "lucide-react";
import { useApp } from "@/lib/app-context";

export function FloatingThemeToggle() {
  const { isDark, toggleTheme } = useApp();

  return (
    <button
      onClick={toggleTheme}
      className="fixed bottom-6 left-6 z-[60] w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 backdrop-blur-xl border border-border bg-card/80 text-foreground"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
