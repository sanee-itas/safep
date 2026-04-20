import Link from "next/link";
import {
  Shield,
  Bell,
  Users,
  BarChart3,
  Smartphone,
  AlertTriangle,
} from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider, WavyPhotoDivider } from "@/components/CurvedDivider";
import action3 from "@/public/assets/action-3.jpg";
import mosaic2 from "@/public/assets/mosaic-2.jpg";
import mosaic5 from "@/public/assets/mosaic-5.jpg";
import cartoonChild from "@/public/assets/cartoon-child.png";
import mascotOwl from "@/public/assets/mascot-owl.png";
import mascotBunny from "@/public/assets/mascot-bunny.png";

export default function FeaturesPage() {
  const sections = [
    {
      icon: BarChart3,
      title: "Real-Time Dismissal Dashboard",
      desc: "See every student's status at a glance. Filter by grade, status, or pickup person. One-click release with instant parent notification.",
      bullets: [
        "Live queue with real-time updates",
        "Filter by announced, waiting, or released",
        "Bulk release for bus riders and walkers",
      ],
      reverse: false,
    },
    {
      icon: Smartphone,
      title: "Parent Mobile App",
      desc: "Parents announce their arrival, get a unique QR code, and receive instant confirmation when their child is released. No more guessing.",
      bullets: [
        "One-tap pickup announcement",
        "Live countdown to dismissal",
        "Works on any device — no app store required",
      ],
      reverse: true,
    },
    {
      icon: Shield,
      title: "QR Code Pickup Verification",
      desc: "Every pickup generates a unique, time-limited QR code. Staff scan to verify identity before releasing any student.",
      bullets: [
        "Auto-expiring codes for security",
        "6-digit backup code if no phone",
        "Full audit trail of every pickup",
      ],
      reverse: false,
    },
    {
      icon: Users,
      title: "Multi-Guardian Management",
      desc: "Parents can add grandparents, nannies, and other authorized persons. Each gets their own verified identity and pickup permissions.",
      bullets: [
        "Unlimited authorized guardians",
        "Per-child permission control",
        "Emergency contact integration",
      ],
      reverse: true,
    },
    {
      icon: AlertTriangle,
      title: "Emergency Alerts & Lockdown Mode",
      desc: "Instantly lock down the school and notify every parent, teacher, and staff member with a single tap. Safety first, always.",
      bullets: [
        "One-tap school-wide lockdown",
        "Push + SMS + email blast",
        "Automatic dismissal freeze",
      ],
      reverse: false,
      danger: true,
    },
    {
      icon: BarChart3,
      title: "Reporting & Analytics",
      desc: "Track dismissal efficiency, identify bottlenecks, and generate compliance reports. Data-driven decisions for safer schools.",
      bullets: [
        "Average pickup time trends",
        "Daily/weekly/monthly reports",
        "FERPA-compliant data export",
      ],
      reverse: true,
    },
  ];

  return (
    <PublicLayout>
      {/* Hero with background image */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src={action3.src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

        {/* Floating blobs */}
        <div className="absolute top-1/3 left-1/5 w-72 h-72 rounded-full bg-brand/15 blur-[120px] animate-float" />
        <div
          className="absolute bottom-1/4 right-1/3 w-56 h-56 rounded-full bg-brand-accent/15 blur-[100px] animate-float"
          style={{ animationDelay: "1.5s" }}
        />

        {/* SVG curves */}
        <svg
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
        >
          <path
            d="M-100,350 C200,200 400,400 700,250 S1200,150 1540,300"
            fill="none"
            stroke="rgba(93,202,165,0.4)"
            strokeWidth="2"
          />
          <path
            d="M-50,400 C250,250 450,450 750,300 S1250,200 1540,350"
            fill="none"
            stroke="rgba(55,138,221,0.3)"
            strokeWidth="1.5"
          />
        </svg>

        {/* Cartoon mascot */}
        <img
          src={cartoonChild.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute right-12 bottom-4 w-24 sm:w-32 animate-float drop-shadow-2xl hidden lg:block opacity-90"
          style={{ animationDelay: "0.8s" }}
        />

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white animate-fade-up">
            Every feature your school needs
          </h1>
          <p className="mt-4 text-lg text-white/75 max-w-xl mx-auto animate-fade-up-1">
            Built for busy school staff and anxious parents alike.
          </p>
        </div>
      </section>

      <WavySineDivider className="-mt-1" />

      {sections.map((s, i) => (
        <div key={i}>
          <section
            className={`py-20 px-4 sm:px-6 lg:px-8 relative ${s.danger ? "bg-card border-y border-destructive/10" : i % 2 === 0 ? "" : "bg-card/50"}`}
          >
            {/* Subtle blob on alternating sections */}
            {i % 2 === 0 && (
              <div className="absolute top-10 right-10 w-48 h-48 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />
            )}
            <div
              className={`max-w-6xl mx-auto flex flex-col ${s.reverse ? "md:flex-row-reverse" : "md:flex-row"} items-center gap-12`}
            >
              <ScrollReveal className="flex-1">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${s.danger ? "bg-destructive/15" : "bg-brand/15"}`}
                >
                  <s.icon
                    size={26}
                    className={
                      s.danger ? "text-destructive" : "text-brand-light"
                    }
                  />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-4">
                  {s.title}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {s.desc}
                </p>
                <ul className="space-y-2.5">
                  {s.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-center gap-2.5 text-sm text-foreground"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.danger ? "bg-destructive" : "bg-brand"}`}
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              </ScrollReveal>
              <ScrollReveal className="flex-1" delay={0.15}>
                <div className="w-full aspect-[4/3] rounded-2xl glass-card flex items-center justify-center overflow-hidden">
                  <s.icon size={64} className="text-brand/20" />
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* Wavy photo dividers between some sections */}
          {i === 1 && (
            <WavyPhotoDivider
              imageUrl={mosaic2}
              height="h-[150px] sm:h-[200px]"
            >
              <p className="text-white font-display text-lg sm:text-xl font-bold drop-shadow-lg">
                Trusted by 2,400+ schools
              </p>
            </WavyPhotoDivider>
          )}
          {i === 3 && (
            <WavyPhotoDivider
              imageUrl={mosaic5}
              height="h-[150px] sm:h-[200px]"
            >
              <p className="text-white font-display text-lg sm:text-xl font-bold drop-shadow-lg">
                Safety at every step
              </p>
            </WavyPhotoDivider>
          )}
        </div>
      ))}

      <WavySineDivider className="bg-card -mt-1" />

      {/* CTA */}
      <section className="py-24 px-4 relative overflow-hidden bg-card">
        <div className="absolute inset-0 gradient-hero opacity-80" />
        <div className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full bg-brand/15 blur-[100px] animate-float" />
        <img
          src={mascotOwl.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute left-8 bottom-8 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.6s" }}
        />
        <img
          src={mascotBunny.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute right-8 top-12 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "1.2s" }}
        />
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Ready to see it in action?
          </h2>
          <p className="text-foreground/70 mb-8">
            Start your free trial today — no credit card required.
          </p>
          <Link
            href="/login"
            className="inline-block px-8 py-3.5 rounded-xl font-semibold bg-foreground text-background btn-press hover:bg-foreground/90 transition-colors"
          >
            Get Started Free →
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
