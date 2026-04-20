"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Menu, X, User, LayoutDashboard } from "lucide-react";
import logoImg from "@/public/assets/logo.png";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

export function PublicNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = usePathname();
  const { isAuthenticated, role, isLoading } = useAuth();

  const dashboardHref =
    role === "superadmin" ? "/admin-portal" :
    role === "admin" ? "/school-admin" :
    role === "teacher" ? "/admin" : "/dashboard";

  const heroPages = ["/", "/features", "/for-schools", "/about", "/faqs", "/contact"];
  const hasHero = heroPages.includes(location);

  const textColor = hasHero && !scrolled ? "text-white" : "text-foreground";
  const textMuted = hasHero && !scrolled ? "text-white/70" : "text-foreground/70";
  const textMuted80 = hasHero && !scrolled ? "text-white/80" : "text-foreground/80";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const links = [
    { to: "/features", label: "Features" },
    { to: "/pricing", label: "Pricing" },
    { to: "/for-schools", label: "For Schools" },
    { to: "/about", label: "About" },
    { to: "/faqs", label: "FAQs" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border shadow-sm" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link href="/" className="flex items-center gap-2.5">
              <img src={logoImg.src} alt="SafePickup" width={32} height={32}
                className={`transition-all duration-300 ${hasHero && !scrolled ? "brightness-0 invert" : ""}`} />
              <span className={`font-display font-bold text-lg transition-colors duration-300 ${textColor}`}>SafePickup</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {links.map((l) => {
                const isActive = location === l.to;
                return (
                  <Link key={l.to} href={l.to}
                    className={isActive
                      ? "px-3.5 py-2 text-sm font-medium text-brand transition-colors rounded-lg bg-brand/10"
                      : `px-3.5 py-2 text-sm font-medium ${textMuted} hover:text-foreground transition-colors rounded-lg hover:bg-white/10`}>
                    {l.label}
                  </Link>
                );
              })}
            </div>

            {/* Desktop right side */}
            <div className="hidden md:flex items-center gap-3">
              {!isLoading && isAuthenticated ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(o => !o)}
                    className={`w-9 h-9 rounded-full border-2 border-brand/40 bg-brand/15 flex items-center justify-center hover:bg-brand/25 transition-colors`}>
                    <User size={18} className="text-brand" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 top-11 w-48 bg-card border border-foreground/10 rounded-xl shadow-xl overflow-hidden">
                      <Link href={dashboardHref} onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-3 text-sm text-foreground hover:bg-foreground/5 transition-colors">
                        <LayoutDashboard size={16} className="text-brand" />
                        Go to Dashboard
                      </Link>
                    </div>
                  )}
                </div>
              ) : !isLoading ? (
                <>
                  <Link href="/login" className={`px-4 py-2 text-sm font-medium ${textMuted80} hover:text-foreground transition-colors`}>
                    Sign In
                  </Link>
                  <Link href="/login" className={`px-5 py-2.5 text-sm font-semibold rounded-xl btn-shimmer ${textColor} btn-press`}>
                    Get Started Free →
                  </Link>
                </>
              ) : null}
            </div>

            {/* Mobile right side */}
            <div className="flex md:hidden items-center gap-2">
              {!isLoading && isAuthenticated ? (
                <Link href={dashboardHref}
                  className="w-9 h-9 rounded-full border-2 border-brand/40 bg-brand/15 flex items-center justify-center">
                  <User size={18} className="text-brand" />
                </Link>
              ) : (
                <Link href="/login" className="px-4 py-2 text-xs font-semibold rounded-lg btn-shimmer text-white btn-press">
                  Get Started
                </Link>
              )}
              <button onClick={() => setMobileOpen(!mobileOpen)} className={`p-2 ${textMuted}`}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-8">
            {links.map((l, i) => (
              <Link key={l.to} href={l.to}
                className="text-2xl font-display font-bold text-foreground/80 hover:text-brand transition-colors"
                style={{ animation: `fadeUp 0.4s ${i * 0.06}s ease both` }}>
                {l.label}
              </Link>
            ))}
            <div className="mt-8 flex flex-col gap-3 w-full max-w-xs" style={{ animation: "fadeUp 0.4s 0.4s ease both" }}>
              {isAuthenticated ? (
                <Link href={dashboardHref}
                  className="block w-full py-3.5 rounded-xl text-center font-semibold btn-shimmer text-foreground btn-press">
                  Go to Dashboard →
                </Link>
              ) : (
                <>
                  <Link href="/login" className="block w-full py-3.5 rounded-xl text-center font-semibold btn-shimmer text-foreground btn-press">
                    Get Started Free →
                  </Link>
                  <Link href="/login" className="block w-full py-3.5 rounded-xl text-center font-medium border border-foreground/20 text-foreground/70">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
