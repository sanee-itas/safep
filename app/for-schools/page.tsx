"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Clock,
  Users,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Award,
} from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider, WavyPhotoDivider } from "@/components/CurvedDivider";
import action1 from "@/public/assets/action-1.jpg";
import action2 from "@/public/assets/action-2.jpg";
import mosaic3 from "@/public/assets/mosaic-3.jpg";
import cartoonTeacherKids from "@/public/assets/cartoon-teacher-kids.png";
import portraitAngela from "@/public/assets/portrait-angela.jpg";
import portraitDavid from "@/public/assets/portrait-david.jpg";
import mascotFox from "@/public/assets/mascot-fox.png";
import cartoonGirlWave from "@/public/assets/cartoon-girl-wave.png";

export default function ForSchoolsPage() {
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const painStats = [
    { value: "25 min", label: "Average dismissal time without software" },
    {
      value: "1 in 5",
      label: "Dismissal incidents involve unauthorized pickup",
    },
    { value: "2+ hrs", label: "Staff time spent on dismissal weekly" },
  ];

  const features = [
    {
      icon: BarChart3,
      title: "Real-Time Queue",
      desc: "See every student's status at a glance and release with one tap.",
    },
    {
      icon: Shield,
      title: "QR Verification",
      desc: "Cryptographic verification ensures only authorized pickups.",
    },
    {
      icon: Users,
      title: "Staff Management",
      desc: "Assign roles and permissions for principals, teachers, and gate staff.",
    },
    {
      icon: AlertTriangle,
      title: "Emergency Alerts",
      desc: "One-tap lockdown with instant notification to all parents and staff.",
    },
  ];

  const testimonials = [
    {
      quote: "We reduced our car line wait time by 40% in the first week.",
      name: "Angela Torres",
      role: "Principal, Riverside Elementary",
      img: portraitAngela,
    },
    {
      quote:
        "The admin dashboard is incredibly intuitive. Zero training needed.",
      name: "David Kim",
      role: "IT Director, Lincoln USD",
      img: portraitDavid,
    },
  ];

  const complianceBadges = ["FERPA", "COPPA", "SOC 2 Type II", "AES-256"];

  return (
    <PublicLayout>
      {/* Hero with background image */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src={action1.src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

        {/* Floating blobs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-brand/15 blur-[120px] animate-float" />
        <div
          className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full bg-brand-accent/15 blur-[100px] animate-float"
          style={{ animationDelay: "1.5s" }}
        />

        {/* SVG curves */}
        <svg
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
        >
          <path
            d="M-100,400 C200,250 400,450 700,300 S1200,200 1540,350"
            fill="none"
            stroke="rgba(93,202,165,0.4)"
            strokeWidth="2"
          />
          <path
            d="M-50,450 C250,300 450,500 750,350 S1250,250 1540,400"
            fill="none"
            stroke="rgba(55,138,221,0.3)"
            strokeWidth="1.5"
          />
        </svg>

        {/* Cartoon mascot */}
        <img
          src={cartoonTeacherKids.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute right-8 bottom-4 w-32 sm:w-40 animate-float drop-shadow-2xl hidden lg:block opacity-90"
          style={{ animationDelay: "0.8s" }}
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white animate-fade-up leading-tight">
              Give Your Staff the Dismissal Tool They Deserve
            </h1>
            <p className="mt-4 text-lg text-white/75 animate-fade-up-1">
              Join 2,400+ schools that have eliminated car line chaos with
              real-time dismissal management.
            </p>
            <div className="mt-8 animate-fade-up-2">
              <Link
                href="/contact"
                className="inline-block px-8 py-3.5 rounded-xl font-semibold bg-brand text-white btn-press shadow-lg shadow-brand/40 hover:bg-brand-light transition-colors"
              >
                Request a Free Demo →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <WavySineDivider className="-mt-1" />

      {/* Pain stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-card/50" />
        <div className="relative max-w-5xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
          {painStats.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <p className="font-display text-3xl font-bold text-destructive">
                {s.value}
              </p>
              <p className="text-sm text-muted-foreground mt-2">{s.label}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Wavy photo divider */}
      <WavyPhotoDivider imageUrl={mosaic3} height="h-[150px] sm:h-[200px]">
        <p className="text-white font-display text-lg sm:text-xl font-bold drop-shadow-lg">
          Built for school administrators
        </p>
      </WavyPhotoDivider>

      {/* Features */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative">
        <div className="absolute top-10 right-10 w-48 h-48 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />
        <img
          src={mascotFox.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -right-4 bottom-8 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-75"
          style={{ animationDelay: "0.6s" }}
        />

        <div className="grid sm:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="glass-card p-6 card-hover">
                <div className="w-12 h-12 rounded-xl bg-brand/15 flex items-center justify-center mb-4">
                  <f.icon size={22} className="text-brand-light" />
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Wavy photo divider */}
      <WavyPhotoDivider imageUrl={action2} height="h-[150px] sm:h-[200px]">
        <p className="text-white font-display text-lg sm:text-xl font-bold drop-shadow-lg">
          Hear from our community
        </p>
      </WavyPhotoDivider>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="glass-card p-6 border-l-2 border-brand/40">
                <p className="text-foreground italic mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.img.src}
                    alt={t.name}
                    loading="lazy"
                    width={100}
                    height={100}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-brand/20"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {t.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Implementation timeline */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto bg-card relative">
        <div className="absolute bottom-0 left-10 w-48 h-48 rounded-full bg-brand-accent/8 blur-[80px] pointer-events-none" />

        <ScrollReveal className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-foreground">
            From signup to live in 3 days
          </h2>
        </ScrollReveal>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              day: "Day 1",
              title: "Import & Setup",
              desc: "Upload student roster and configure school settings.",
            },
            {
              day: "Day 2",
              title: "Staff Training",
              desc: "Quick 30-minute walkthrough for teachers and gate staff.",
            },
            {
              day: "Day 3",
              title: "Go Live",
              desc: "Parents connect and you run your first managed dismissal.",
            },
          ].map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.15}>
              <div className="text-center">
                <span className="font-mono text-sm text-brand font-semibold">
                  {s.day}
                </span>
                <h3 className="font-semibold text-foreground mt-1 mb-1">
                  {s.title}
                </h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <WavySineDivider />

      {/* Compliance */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold text-foreground mb-8">
              Enterprise-grade compliance
            </h2>
          </ScrollReveal>
          <div className="flex flex-wrap justify-center gap-4">
            {complianceBadges.map((b) => (
              <div
                key={b}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-brand/30 bg-brand/10"
              >
                <Award size={14} className="text-brand" />
                <span className="text-sm font-medium text-foreground">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Demo form */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-xl mx-auto bg-card relative">
        <div className="absolute top-10 right-0 w-40 h-40 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />
        <img
          src={cartoonGirlWave.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -left-16 top-1/3 w-20 sm:w-24 animate-float drop-shadow-2xl hidden xl:block opacity-75"
          style={{ animationDelay: "1s" }}
        />

        <ScrollReveal className="text-center mb-8">
          <h2 className="font-display text-3xl font-bold text-foreground">
            Request a demo
          </h2>
          <p className="text-muted-foreground mt-2">
            See SafePickup in action for your school.
          </p>
        </ScrollReveal>

        {demoSubmitted ? (
          <div className="glass-card p-12 text-center animate-scale-in">
            <CheckCircle2 size={40} className="text-brand mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-foreground mb-2">
              Demo requested!
            </h3>
            <p className="text-sm text-muted-foreground">
              Our team will reach out within 24 hours.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDemoSubmitted(true);
            }}
            className="glass-card p-8 space-y-4"
          >
            <input
              type="text"
              required
              placeholder="Full Name *"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="text"
              required
              placeholder="Title / Role *"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="text"
              required
              placeholder="School Name *"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="text"
              placeholder="District (if applicable)"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="number"
              placeholder="Approximate # of students"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <input
              type="tel"
              placeholder="Phone number"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-semibold btn-shimmer text-foreground btn-press"
            >
              Request Demo →
            </button>
          </form>
        )}
      </section>

      <WavySineDivider />
    </PublicLayout>
  );
}
