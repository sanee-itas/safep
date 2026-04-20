"use client";
import Link from "next/link";
import {
  Shield,
  MapPin,
  MessageCircle,
  Bell,
  Users,
  Lock,
  Smartphone,
  BarChart3,
  Clock,
  ChevronRight,
  Play,
  CheckCircle2,
  XCircle,
  Star,
  Zap,
  ArrowRight,
  Building2,
  GraduationCap,
  Heart,
  Award,
  ShieldCheck,
  FileCheck,
  Quote,
  ChevronLeft,
} from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal, useCountUp } from "@/components/ScrollReveal";
import {
  WavySineDivider,
  WaveDividerColored,
  WavyPhotoDivider,
} from "@/components/CurvedDivider";
import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import logoImg from "@/public/assets/logo.png";
import heroBg from "@/public/assets/hero-bg.jpg";
import roleAdmin from "@/public/assets/role-admin.png";
import roleTeacher from "@/public/assets/role-teacher.png";
import roleParent from "@/public/assets/role-parent.png";
import stepRegister from "@/public/assets/step-register.png";
import stepConnect from "@/public/assets/step-connect.png";
import stepGoLive from "@/public/assets/step-golive.png";
import testimonialBg from "@/public/assets/testimonial-bg.jpg";
import action1 from "@/public/assets/action-1.jpg";
import action2 from "@/public/assets/action-2.jpg";
import action3 from "@/public/assets/action-3.jpg";
import mosaic1 from "@/public/assets/mosaic-1.jpg";
import mosaic2 from "@/public/assets/mosaic-2.jpg";
import mosaic3 from "@/public/assets/mosaic-3.jpg";
import mosaic4 from "@/public/assets/mosaic-4.jpg";
import mosaic5 from "@/public/assets/mosaic-5.jpg";
import mosaic6 from "@/public/assets/mosaic-6.jpg";
import cartoonChild from "@/public/assets/cartoon-child.png";
import cartoonParentChild from "@/public/assets/cartoon-parent-child.png";
import cartoonTeacherKids from "@/public/assets/cartoon-teacher-kids.png";
import cartoonKidsGroup from "@/public/assets/cartoon-kids-group.png";
import portraitAngela from "@/public/assets/portrait-angela.jpg";
import portraitMarcus from "@/public/assets/portrait-marcus.jpg";
import portraitDavid from "@/public/assets/portrait-david.jpg";
import portraitLisa from "@/public/assets/portrait-lisa.jpg";
import portraitRobert from "@/public/assets/portrait-robert.jpg";

export default function HomePage() {
  return (
    <PublicLayout>
      <HeroSection />
      {/* Wavy photo divider between hero and social proof */}
      <WavyPhotoDivider imageUrl={mosaic3} height="h-[200px] sm:h-[280px]">
        <div className="text-center px-4">
          <p className="text-white font-display text-2xl sm:text-3xl font-bold drop-shadow-lg">
            Trusted by schools everywhere
          </p>
        </div>
      </WavyPhotoDivider>
      <PhotoMosaic />
      <WavySineDivider className="bg-card -mt-1" />
      <ProblemSolution />
      <WavyPhotoDivider imageUrl={action2} height="h-[180px] sm:h-[250px]">
        <div className="text-center px-4">
          <p className="text-white font-display text-xl sm:text-2xl font-bold drop-shadow-lg">
            Powerful features, simple to use
          </p>
        </div>
      </WavyPhotoDivider>
      <BentoFeatures />
      <WavySineDivider className="bg-card -mt-1" />
      <div className="bg-card">
        <HowItWorks />
      </div>
      <WavyPhotoDivider imageUrl={action1} height="h-[180px] sm:h-[250px]">
        <div className="text-center px-4">
          <p className="text-white font-display text-xl sm:text-2xl font-bold drop-shadow-lg">
            See it in action
          </p>
        </div>
      </WavyPhotoDivider>
      <ActionSlider />
      <WavySineDivider className="bg-card -mt-1" />
      <div className="bg-card">
        <RoleBasedSection />
      </div>
      <WavyPhotoDivider
        imageUrl={testimonialBg}
        height="h-[180px] sm:h-[250px]"
      >
        <div className="text-center px-4">
          <p className="text-white font-display text-xl sm:text-2xl font-bold drop-shadow-lg">
            Hear from our community
          </p>
        </div>
      </WavyPhotoDivider>
      <TestimonialSlider />
      <WavySineDivider className="-mt-1" />
      <StatsSection />
      <FinalCTA />
    </PublicLayout>
  );
}

/* ================================================================
   HERO — Background image with gradient overlay + cartoon character
   ================================================================ */
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with overlay */}
      <img
        src={heroBg.src}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
      <div className="absolute inset-0 gradient-mesh-animated opacity-30" />

      {/* Floating decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-brand/15 blur-[120px] animate-float" />
      <div
        className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-brand-accent/15 blur-[100px] animate-float"
        style={{ animationDelay: "1.5s" }}
      />

      {/* Organic flowing SVG curves */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <path
          d="M-100,600 C200,400 400,700 700,450 S1200,300 1540,500"
          fill="none"
          stroke="rgba(93,202,165,0.4)"
          strokeWidth="2"
        />
        <path
          d="M-50,650 C250,450 450,750 750,500 S1250,350 1540,550"
          fill="none"
          stroke="rgba(55,138,221,0.3)"
          strokeWidth="1.5"
        />
        <path
          d="M-100,350 C300,200 500,400 800,250 S1100,400 1540,300"
          fill="none"
          stroke="rgba(93,202,165,0.25)"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm mb-6 animate-fade-up">
            <span className="w-2 h-2 rounded-full bg-brand-light animate-pulse-dot" />
            <span className="text-sm font-medium text-white/90">
              Trusted by 2,400+ schools nationwide
            </span>
          </div>

          <h1
            className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.05] tracking-tight animate-fade-up-1"
            style={{ letterSpacing: "-0.02em" }}
          >
            Every Child. <span className="text-brand-light">Every Day.</span>{" "}
            Safely Home.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-white/75 leading-relaxed max-w-xl mx-auto lg:mx-0 animate-fade-up-2">
            The school dismissal platform that parents, teachers, and
            administrators love. Real-time tracking. Instant alerts. Zero chaos.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start animate-fade-up-3">
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-xl font-semibold bg-brand text-white btn-press text-base shadow-lg shadow-brand/40 hover:bg-brand-light transition-colors"
            >
              Get Started Free →
            </Link>
            <button className="px-6 py-3.5 rounded-xl font-medium bg-white/20 border border-white/30 text-white hover:bg-white/30 transition-colors btn-press flex items-center gap-2 backdrop-blur-sm">
              <Play size={16} className="fill-current" /> Watch Demo
            </button>
          </div>

          {/* Role-based entry */}
          <div className="mt-10 animate-fade-up-4">
            <p className="text-sm text-white/50 mb-3">Get started as a...</p>
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              {[
                {
                  icon: Building2,
                  label: "School Admin",
                  color: "bg-brand/20 text-brand-light border-brand/30",
                },
                {
                  icon: GraduationCap,
                  label: "Teacher",
                  color:
                    "bg-brand-accent/20 text-blue-300 border-brand-accent/30",
                },
                {
                  icon: Heart,
                  label: "Parent",
                  color: "bg-brand-warn/20 text-amber-300 border-brand-warn/30",
                },
              ].map((role) => (
                <Link
                  key={role.label}
                  href="/login"
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl border ${role.color} backdrop-blur-sm hover:scale-105 transition-transform btn-press`}
                >
                  <role.icon size={18} />
                  <span className="text-sm font-medium">{role.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Phone mockup + cartoon character */}
        <div className="flex-shrink-0 animate-fade-up-2 relative">
          {/* Cartoon child floating */}
          <img
            src={cartoonChild.src}
            alt="Happy child waving"
            width={512}
            height={512}
            className="absolute -left-24 -bottom-6 w-28 sm:w-36 z-20 animate-float drop-shadow-2xl hidden lg:block"
            style={{ animationDelay: "0.8s" }}
          />

          <div
            className="absolute -left-16 top-20 glass-card p-3 rounded-xl animate-float hidden lg:flex items-center gap-2 z-20"
            style={{ animationDelay: "0.5s" }}
          >
            <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center">
              <CheckCircle2 size={14} className="text-brand-light" />
            </div>
            <div>
              <p className="text-[10px] font-medium text-foreground">
                Emma picked up
              </p>
              <p className="text-[8px] text-muted-foreground">Just now</p>
            </div>
          </div>

          <div
            className="absolute -right-12 top-44 glass-card p-3 rounded-xl animate-float hidden lg:flex items-center gap-2 z-20"
            style={{ animationDelay: "1s" }}
          >
            <div className="w-8 h-8 rounded-full bg-brand-accent/20 flex items-center justify-center">
              <Bell size={14} className="text-blue-300" />
            </div>
            <div>
              <p className="text-[10px] font-medium text-foreground">
                Parent arriving
              </p>
              <p className="text-[8px] text-muted-foreground">2 min ago</p>
            </div>
          </div>

          <div
            className="absolute -left-10 bottom-32 glass-card p-3 rounded-xl animate-float hidden lg:flex items-center gap-2 z-20"
            style={{ animationDelay: "2s" }}
          >
            <div className="w-8 h-8 rounded-full bg-brand-warn/20 flex items-center justify-center">
              <Shield size={14} className="text-amber-300" />
            </div>
            <div>
              <p className="text-[10px] font-medium text-foreground">
                QR verified ✓
              </p>
              <p className="text-[8px] text-muted-foreground">Secure pickup</p>
            </div>
          </div>

          <div className="relative w-[280px] sm:w-[320px] h-[580px] sm:h-[640px] rounded-[40px] border-2 border-foreground/10 bg-card shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-background rounded-b-2xl" />
            <div className="p-5 pt-10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Good afternoon
                  </p>
                  <p className="font-semibold text-foreground text-sm">
                    Sarah 👋
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center">
                  <Bell size={14} className="text-brand-light" />
                </div>
              </div>
              <div className="glass-card p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse-dot" />
                  <span className="text-[10px] text-brand-light font-medium">
                    School in Session
                  </span>
                </div>
                <p className="text-xs text-foreground font-medium">
                  Emma, Grade 3
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Riverside Elementary
                </p>
                <p className="font-mono text-2xl font-bold text-foreground mt-3">
                  1h 42m
                </p>
                <div className="mt-3 py-2 rounded-lg btn-shimmer text-center text-xs font-semibold text-foreground">
                  Announce Pickup
                </div>
              </div>
              <div className="flex gap-2">
                {["Early", "Delegate", "Message", "Absent"].map((a) => (
                  <div key={a} className="flex-1 glass-card p-2 text-center">
                    <p className="text-[8px] text-muted-foreground">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   PHOTO MOSAIC — Social proof strip
   ================================================================ */
function PhotoMosaic() {
  const images = [mosaic1, mosaic2, mosaic3, mosaic4, mosaic5, mosaic6];

  return (
    <section className="py-16 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="flex -space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className="text-brand-warn fill-brand-warn"
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-foreground">4.9/5</span>
            <span className="text-sm text-muted-foreground">
              from 2,400+ schools
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Loved by schools and families everywhere
          </h2>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4 mb-10">
          {images.map((src, i) => (
            <div
              key={i}
              className={`rounded-2xl overflow-hidden shadow-lg ${i % 2 === 0 ? "-rotate-2" : "rotate-2"} hover:rotate-0 transition-transform duration-300`}
            >
              <img
                src={src.src}
                alt={`School community ${i + 1}`}
                loading="lazy"
                width={640}
                height={640}
                className="w-full h-28 sm:h-36 object-cover"
              />
            </div>
          ))}
        </div>

        {/* Cartoon kids group decoration */}
        <div className="flex justify-center mb-8">
          <img
            src={cartoonKidsGroup.src}
            alt="Happy children"
            loading="lazy"
            width={512}
            height={512}
            className="w-48 sm:w-64 drop-shadow-lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
          {[
            { icon: ShieldCheck, label: "SOC 2 Certified" },
            { icon: FileCheck, label: "FERPA Compliant" },
            { icon: Lock, label: "COPPA Compliant" },
            { icon: Award, label: "EdTech Award 2024" },
          ].map((badge) => (
            <div
              key={badge.label}
              className="flex items-center gap-2 text-muted-foreground"
            >
              <badge.icon size={18} className="text-brand" />
              <span className="text-xs sm:text-sm font-medium">
                {badge.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   PROBLEM / SOLUTION
   ================================================================ */
function ProblemSolution() {
  const problems = [
    {
      icon: Clock,
      text: "Long car line backups every afternoon",
      detail: "45+ minute waits during peak",
    },
    {
      icon: XCircle,
      text: "No way to know if your child was picked up",
      detail: "Anxious parents calling the office",
    },
    {
      icon: Lock,
      text: "Unauthorized pickups are hard to prevent",
      detail: "Paper lists are easily bypassed",
    },
  ];
  const solutions = [
    {
      icon: Zap,
      text: "Real-time queue clears lines in minutes",
      detail: "Average wait drops to under 2 min",
    },
    {
      icon: Bell,
      text: "Instant notifications at every step",
      detail: "Push, SMS, and email alerts",
    },
    {
      icon: Shield,
      text: "QR verification ensures only authorized pickups",
      detail: "Military-grade identity checks",
    },
  ];

  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Cartoon decoration */}
      <img
        src={cartoonParentChild.src}
        alt=""
        loading="lazy"
        width={512}
        height={512}
        className="absolute -right-4 top-8 w-24 sm:w-32 opacity-80 hidden lg:block drop-shadow-lg"
      />

      <ScrollReveal className="text-center mb-20">
        <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
          The Problem
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
          Dismissal shouldn't be stressful
        </h2>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Schools spend thousands of hours per year managing chaotic dismissal
          processes. Parents worry. Staff burn out.
        </p>
      </ScrollReveal>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-16 relative">
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-border">
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-brand flex items-center justify-center">
            <ArrowRight size={18} className="text-white" />
          </div>
        </div>

        <div className="space-y-5">
          <p className="text-sm font-semibold text-destructive uppercase tracking-wider mb-4 flex items-center gap-2">
            <XCircle size={16} /> Before SafePickup
          </p>
          {problems.map((p, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="flex items-start gap-4 p-5 rounded-2xl border border-destructive/20 bg-destructive/5">
                <div className="w-11 h-11 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  <p.icon size={20} className="text-destructive" />
                </div>
                <div>
                  <p className="text-foreground font-medium">{p.text}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {p.detail}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="space-y-5">
          <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-4 flex items-center gap-2">
            <CheckCircle2 size={16} /> After SafePickup
          </p>
          {solutions.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.1 + 0.15}>
              <div className="flex items-start gap-4 p-5 rounded-2xl border border-brand/20 bg-brand/5">
                <div className="w-11 h-11 rounded-xl bg-brand/15 flex items-center justify-center shrink-0">
                  <s.icon size={20} className="text-brand-light" />
                </div>
                <div>
                  <p className="text-foreground font-medium">{s.text}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {s.detail}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   BENTO FEATURES — with background texture
   ================================================================ */
function BentoFeatures() {
  const features = [
    {
      icon: MapPin,
      title: "Real-Time Pickup Tracking",
      desc: "Live map view shows exactly where each student is in the dismissal process. Track every step from classroom to car.",
      span: "md:col-span-2 md:row-span-2",
      accent: "from-brand/10 to-brand-accent/5",
    },
    {
      icon: Bell,
      title: "Instant Parent Notifications",
      desc: "Push, SMS, and email alerts at every stage of pickup.",
      span: "",
      accent: "from-brand-accent/10 to-transparent",
    },
    {
      icon: Shield,
      title: "QR Code Check-Out",
      desc: "Secure verification ensures only authorized pickups.",
      span: "",
      accent: "from-brand/10 to-transparent",
    },
    {
      icon: Users,
      title: "Multi-Guardian Support",
      desc: "Add and manage multiple authorized pickup persons with photo ID.",
      span: "",
      accent: "from-brand-warn/10 to-transparent",
    },
    {
      icon: Lock,
      title: "Emergency Lockdown",
      desc: "Instant school-wide emergency communication and lockdown alerts.",
      span: "",
      accent: "from-destructive/10 to-transparent",
    },
    {
      icon: Smartphone,
      title: "Works on Any Device",
      desc: "iOS, Android, and web — no app download required for parents.",
      span: "",
      accent: "from-brand-accent/10 to-transparent",
    },
  ];

  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle pattern background */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <ScrollReveal className="text-center mb-16">
          <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
            Features
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Everything you need. Nothing you don't.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            A complete toolkit for safe, efficient school dismissal — built with
            love for schools.
          </p>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <ScrollReveal key={i} delay={i * 0.08} className={f.span}>
              <div
                className={`h-full rounded-2xl border border-border p-6 sm:p-8 card-hover group relative overflow-hidden bg-card ${f.span.includes("row-span-2") ? "flex flex-col justify-between min-h-[340px]" : ""}`}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${f.accent} pointer-events-none`}
                />
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-brand/15 flex items-center justify-center mb-5 group-hover:bg-brand/25 transition-colors">
                    <f.icon size={22} className="text-brand-light" />
                  </div>
                  <h3 className="font-semibold text-foreground text-lg mb-2">
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.desc}
                  </p>
                </div>

                {f.span.includes("row-span-2") && (
                  <div className="relative z-10 mt-6 bg-background/50 rounded-xl p-4 border border-border">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-3 h-3 rounded-full bg-brand animate-pulse-dot" />
                      <span className="text-xs font-medium text-foreground">
                        Live Tracking
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        "Grade 1 — 12 students",
                        "Grade 2 — 8 students",
                        "Grade 3 — 15 students",
                      ].map((g) => (
                        <div
                          key={g}
                          className="text-[10px] text-muted-foreground bg-muted/50 rounded-lg p-2"
                        >
                          {g}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 h-2 bg-brand/20 rounded-full overflow-hidden">
                      <div className="h-full bg-brand rounded-full w-3/5 transition-all" />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      21 of 35 students picked up
                    </p>
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   HOW IT WORKS — Creative numbered design with cartoon illustrations
   ================================================================ */
function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Register Your School",
      desc: "Sign up and import your student roster in minutes. CSV upload or manual entry — we make onboarding effortless.",
      img: stepRegister,
      cartoon: cartoonChild,
      color: "from-brand/10 to-brand/5",
    },
    {
      num: "02",
      title: "Connect Parents",
      desc: "Parents download the app, verify their identity, and link their children. Secure and simple.",
      img: stepConnect,
      cartoon: cartoonParentChild,
      color: "from-brand-accent/10 to-brand-accent/5",
    },
    {
      num: "03",
      title: "Go Live!",
      desc: "Start managing dismissal in real-time from day one. Zero training needed — it just works.",
      img: stepGoLive,
      cartoon: cartoonTeacherKids,
      color: "from-brand-warn/10 to-brand-warn/5",
    },
  ];

  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ScrollReveal className="text-center mb-20">
        <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
          Getting Started
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
          Up and running in 3 steps
        </h2>
        <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
          From sign-up to your first dismissal — it takes less than 10 minutes.
        </p>
      </ScrollReveal>

      <div className="relative">
        {/* Connecting dotted line */}
        <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] -translate-y-1/2">
          <svg
            className="w-full h-4"
            viewBox="0 0 1000 16"
            preserveAspectRatio="none"
          >
            <path
              d="M0,8 C166,0 333,16 500,8 C666,0 833,16 1000,8"
              fill="none"
              stroke="var(--brand)"
              strokeWidth="2"
              strokeDasharray="8 6"
              opacity="0.3"
            />
          </svg>
        </div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.15}>
              <div className="relative text-center group">
                {/* Large watermark number */}
                <span className="font-display text-[120px] sm:text-[150px] font-bold text-brand/8 absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none select-none leading-none">
                  {s.num}
                </span>

                {/* Card */}
                <div
                  className={`relative z-10 rounded-3xl border border-border p-6 pt-4 bg-gradient-to-b ${s.color} bg-card card-hover`}
                >
                  {/* Illustration */}
                  <div className="w-full h-40 sm:h-48 flex items-center justify-center mb-4 relative">
                    <img
                      src={s.img.src}
                      alt={s.title}
                      loading="lazy"
                      width={512}
                      height={512}
                      className="h-full w-auto object-contain drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Small cartoon peeking */}
                    <img
                      src={s.cartoon.src}
                      alt=""
                      loading="lazy"
                      width={512}
                      height={512}
                      className="absolute -bottom-2 -right-2 w-16 sm:w-20 drop-shadow-md"
                    />
                  </div>

                  {/* Step number badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 border border-brand/20 mb-3">
                    <span className="text-xs font-bold text-brand">
                      Step {s.num}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-foreground mb-3">
                    {s.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   ACTION SLIDER — "See SafePickup in Action" image carousel
   ================================================================ */
function ActionSlider() {
  const slides = [
    {
      img: action1,
      title: "Organized Pickup Lines",
      desc: "No more chaos — cars flow smoothly through the pickup zone.",
    },
    {
      img: action2,
      title: "Real-Time Parent Notifications",
      desc: "Parents know exactly when their child is ready — right on their phone.",
    },
    {
      img: action3,
      title: "Staff Managing Dismissal",
      desc: "Teachers use tablets to release students quickly and safely.",
    },
  ];

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    const interval = setInterval(() => emblaApi.scrollNext(), 4000);
    return () => {
      emblaApi.off("select", onSelect);
      clearInterval(interval);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="py-28 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-14">
          <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
            In Action
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            See SafePickup in action
          </h2>
        </ScrollReveal>

        <div className="relative">
          <div ref={emblaRef} className="overflow-hidden rounded-3xl">
            <div className="flex">
              {slides.map((slide, i) => (
                <div
                  key={i}
                  className="flex-[0_0_90%] sm:flex-[0_0_70%] min-w-0 pl-4"
                >
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl group">
                    <img
                      src={slide.img.src}
                      alt={slide.title}
                      loading="lazy"
                      width={800}
                      height={600}
                      className="w-full h-[300px] sm:h-[400px] object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
                        {slide.title}
                      </h3>
                      <p className="text-sm text-white/80">{slide.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => emblaApi?.scrollPrev()}
              className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronLeft size={18} className="text-foreground" />
            </button>
            <div className="flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => emblaApi?.scrollTo(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${i === selectedIndex ? "bg-brand w-8" : "bg-muted-foreground/30"}`}
                />
              ))}
            </div>
            <button
              onClick={() => emblaApi?.scrollNext()}
              className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronRight size={18} className="text-foreground" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   ROLE-BASED SECTION — with cartoon illustrations
   ================================================================ */
function RoleBasedSection() {
  const roles = [
    {
      img: roleAdmin,
      title: "School Administrators",
      color: "border-brand/30 bg-gradient-to-b from-brand/10 to-brand/5",
      benefits: [
        "Real-time dismissal dashboard",
        "Student roster management",
        "Compliance & reporting",
        "Emergency lockdown controls",
      ],
    },
    {
      img: roleTeacher,
      title: "Teachers & Staff",
      color:
        "border-brand-accent/30 bg-gradient-to-b from-brand-accent/10 to-brand-accent/5",
      benefits: [
        "One-tap student release",
        "Classroom queue view",
        "Staff messaging",
        "Absence tracking",
      ],
    },
    {
      img: roleParent,
      title: "Parents & Guardians",
      color:
        "border-brand-warn/30 bg-gradient-to-b from-brand-warn/10 to-brand-warn/5",
      benefits: [
        "Announce arrival instantly",
        "Live pickup status updates",
        "Delegate pickups securely",
        "Multi-child support",
      ],
    },
  ];

  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ScrollReveal className="text-center mb-16">
        <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
          For Everyone
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
          Built for everyone involved
        </h2>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Whether you run the school, teach the class, or pick up the kids —
          SafePickup works for you.
        </p>
      </ScrollReveal>

      <div className="grid md:grid-cols-3 gap-6">
        {roles.map((role, i) => (
          <ScrollReveal key={i} delay={i * 0.12}>
            <div
              className={`rounded-2xl border ${role.color} p-7 sm:p-8 card-hover h-full flex flex-col`}
            >
              {/* Illustration */}
              <div className="w-full h-36 flex items-center justify-center mb-5">
                <img
                  src={role.img.src}
                  alt={role.title}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="h-full w-auto object-contain"
                />
              </div>

              <h3 className="font-display text-xl font-bold text-foreground mb-5">
                {role.title}
              </h3>
              <ul className="space-y-3 flex-1">
                {role.benefits.map((b, j) => (
                  <li
                    key={j}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <CheckCircle2 size={16} className="text-brand shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-light transition-colors"
              >
                Get Started <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

/* ================================================================
   TESTIMONIAL SLIDER — ClassDojo-inspired carousel with photos
   ================================================================ */
function TestimonialSlider() {
  const testimonials = [
    {
      quote:
        "We reduced our car line wait time by 40% in the first week. Parents are happier, staff is less stressed, and dismissal just works now.",
      name: "Angela Torres",
      role: "Principal, Riverside Elementary",
      color: "ring-brand",
      img: portraitAngela,
    },
    {
      quote:
        "I always know exactly when my daughter has been picked up. The peace of mind is priceless.",
      name: "Marcus Webb",
      role: "Parent of 2",
      color: "ring-brand-accent",
      img: portraitMarcus,
    },
    {
      quote:
        "The admin dashboard is incredibly intuitive. Our staff needed zero training — they were managing dismissal on day one.",
      name: "David Kim",
      role: "IT Director, Lincoln USD",
      color: "ring-brand-warn",
      img: portraitDavid,
    },
    {
      quote:
        "As a teacher, I love the one-tap release. No more walkie-talkies and paper lists!",
      name: "Lisa Chen",
      role: "Teacher, Oakwood Prep",
      color: "ring-purple-500",
      img: portraitLisa,
    },
    {
      quote:
        "We needed something that worked for 800+ students and SafePickup scaled perfectly. Implementation took under a week.",
      name: "Robert Hughes",
      role: "Superintendent, Valley View ISD",
      color: "ring-brand",
      img: portraitRobert,
    },
  ];

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    slidesToScroll: 1,
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    const interval = setInterval(() => emblaApi.scrollNext(), 5000);
    return () => {
      emblaApi.off("select", onSelect);
      clearInterval(interval);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-14">
          <p className="text-sm font-semibold text-brand uppercase tracking-wider mb-3">
            Testimonials
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Real stories, real impact
          </h2>
        </ScrollReveal>

        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-5"
              >
                <div className="rounded-2xl border border-border p-7 bg-card card-hover h-full flex flex-col">
                  <Quote size={28} className="text-brand/30 mb-4" />
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        size={14}
                        className="text-brand-warn fill-brand-warn"
                      />
                    ))}
                  </div>
                  <p className="text-foreground text-sm leading-relaxed mb-6 flex-1">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3">
                    <img
                      src={t.img.src}
                      alt={t.name}
                      loading="lazy"
                      width={512}
                      height={512}
                      className={`w-12 h-12 rounded-full ring-2 ${t.color} object-cover`}
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {t.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nav */}
        <div className="flex items-center justify-center gap-4 mt-10">
          <button
            onClick={() => emblaApi?.scrollPrev()}
            className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"
          >
            <ChevronLeft size={18} className="text-foreground" />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => emblaApi?.scrollTo(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === selectedIndex ? "bg-brand w-6" : "bg-muted-foreground/30"}`}
              />
            ))}
          </div>
          <button
            onClick={() => emblaApi?.scrollNext()}
            className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors"
          >
            <ChevronRight size={18} className="text-foreground" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   STATS — with animated counters
   ================================================================ */
function StatsSection() {
  const s1 = useCountUp(2400);
  const s2 = useCountUp(180000);
  const s3 = useCountUp(99);
  const s4 = useCountUp(2);

  const stats = [
    {
      ref: s1.ref,
      value: `${s1.count.toLocaleString()}+`,
      label: "Schools Nationwide",
      icon: Building2,
    },
    {
      ref: s2.ref,
      value: `${s2.count.toLocaleString()}+`,
      label: "Happy Parents",
      icon: Heart,
    },
    {
      ref: s3.ref,
      value: `${s3.count}.9%`,
      label: "Uptime SLA",
      icon: ShieldCheck,
    },
    {
      ref: s4.ref,
      value: `< ${s4.count} min`,
      label: "Avg Pickup Time",
      icon: Clock,
    },
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-card">
      <div className="absolute inset-0 bg-gradient-to-br from-brand/8 via-transparent to-brand-accent/8" />
      {/* Decorative dots */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* Cartoon decoration */}
      <img
        src={cartoonKidsGroup.src}
        alt=""
        loading="lazy"
        width={512}
        height={512}
        className="absolute bottom-4 right-8 w-32 opacity-20 hidden lg:block"
      />

      <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
        {stats.map((s, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div ref={s.ref} className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center mx-auto mb-4">
                <s.icon size={24} className="text-brand-light" />
              </div>
              <p className="font-display text-4xl sm:text-5xl font-bold text-brand">
                {s.value}
              </p>
              <p className="text-sm text-muted-foreground mt-2 font-medium">
                {s.label}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

/* ================================================================
   FINAL CTA
   ================================================================ */
function FinalCTA() {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 gradient-hero" />
      <svg
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
      >
        <path
          d="M-100,350 C200,200 600,400 900,250 S1300,350 1540,200"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1.5"
        />
        <path
          d="M-50,400 C250,250 650,450 950,300 S1350,400 1540,250"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <ScrollReveal>
          {/* Cartoon decoration */}
          <div className="flex justify-center mb-6">
            <img
              src={cartoonParentChild.src}
              alt=""
              loading="lazy"
              width={512}
              height={512}
              className="w-24 sm:w-32 drop-shadow-lg"
            />
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5">
            Ready to make dismissal effortless?
          </h2>
          <p className="text-lg text-white/70 mb-8 max-w-xl mx-auto">
            Join 2,400+ schools that trust SafePickup. Set up in under 10
            minutes. No credit card required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-8 py-4 rounded-xl font-semibold bg-white text-brand-dark btn-press text-base hover:bg-white/90 transition-colors shadow-lg"
            >
              Get Started Free →
            </Link>
            <Link
              href="/contact"
              className="px-6 py-4 rounded-xl font-medium border border-white/25 text-white hover:bg-white/10 transition-colors btn-press"
            >
              Schedule a Demo
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            {[
              { icon: ShieldCheck, label: "SOC 2" },
              { icon: FileCheck, label: "FERPA" },
              { icon: Lock, label: "COPPA" },
            ].map((b) => (
              <div
                key={b.label}
                className="flex items-center gap-2 text-white/60"
              >
                <b.icon size={16} />
                <span className="text-xs font-medium">{b.label} Compliant</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-white/40">
            Free plan available · Cancel anytime · 256-bit encryption
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
