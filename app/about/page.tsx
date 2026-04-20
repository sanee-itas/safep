import { Shield, Lock, Lightbulb } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider, WavyPhotoDivider } from "@/components/CurvedDivider";
import mosaic1 from "@/public/assets/mosaic-1.jpg";
import mosaic4 from "@/public/assets/mosaic-4.jpg";
import cartoonParentChild from "@/public/assets/cartoon-parent-child.png";
import mascotTurtle from "@/public/assets/mascot-turtle.png";
import cartoonGirlWave from "@/public/assets/cartoon-girl-wave.png";
import portraitAngela from "@/public/assets/portrait-angela.jpg";
import portraitMarcus from "@/public/assets/portrait-marcus.jpg";
import portraitDavid from "@/public/assets/portrait-david.jpg";
import portraitLisa from "@/public/assets/portrait-lisa.jpg";
import portraitRobert from "@/public/assets/portrait-robert.jpg";

export default function AboutPage() {
  const values = [
    {
      icon: Shield,
      title: "Safety First",
      desc: "Every feature is designed with child safety as the top priority.",
    },
    {
      icon: Lock,
      title: "Privacy by Design",
      desc: "FERPA, COPPA, and SOC 2 compliant from day one.",
    },
    {
      icon: Lightbulb,
      title: "Built for Simplicity",
      desc: "So intuitive, your staff needs zero training.",
    },
  ];

  const team = [
    {
      name: "Alex Rivera",
      title: "CEO & Co-Founder",
      bio: "Former parent volunteer turned edtech entrepreneur.",
      img: portraitAngela,
    },
    {
      name: "Dr. Priya Patel",
      title: "CTO",
      bio: "Ex-Google engineer with a passion for child safety tech.",
      img: portraitDavid,
    },
    {
      name: "Marcus Johnson",
      title: "Head of Product",
      bio: "Former teacher who lived the car line chaos firsthand.",
      img: portraitMarcus,
    },
    {
      name: "Sarah Kim",
      title: "VP of Education",
      bio: "15 years in school administration and operations.",
      img: portraitLisa,
    },
    {
      name: "David Chen",
      title: "Head of Engineering",
      bio: "Built real-time systems at Uber and DoorDash.",
      img: portraitRobert,
    },
    {
      name: "Lisa Torres",
      title: "Head of Customer Success",
      bio: "Dedicated to making every school onboarding seamless.",
      img: portraitAngela,
    },
  ];

  const timeline = [
    { year: "2021", event: "Founded in Austin, TX by two frustrated parents" },
    { year: "2022", event: "First 50 schools onboarded across Texas" },
    { year: "2023", event: "Raised $8M Series A funding" },
    { year: "2024", event: "Reached 1,000 schools nationwide" },
    { year: "2025", event: "Launched enterprise tier for school districts" },
    { year: "2026", event: "2,400+ schools and growing rapidly" },
  ];

  return (
    <PublicLayout>
      {/* Hero with background image */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src={mosaic1.src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />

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
          src={cartoonParentChild.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute right-8 bottom-8 w-28 sm:w-36 animate-float drop-shadow-2xl hidden lg:block opacity-90"
          style={{ animationDelay: "0.8s" }}
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm mb-6 animate-fade-up">
            <span className="w-2 h-2 rounded-full bg-brand-light animate-pulse-dot" />
            <span className="text-sm font-medium text-white/90">
              Founded 2021
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white animate-fade-up-1">
            Built by parents, for schools
          </h1>
          <p className="mt-4 text-lg text-white/75 max-w-2xl mx-auto animate-fade-up-2">
            We started SafePickup because we were frustrated parents who knew
            there had to be a better way to manage school dismissal.
          </p>
        </div>
      </section>

      <WavySineDivider className="-mt-1" />

      {/* Mission */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative">
        {/* Floating blob */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-brand/10 blur-[100px] pointer-events-none" />

        <ScrollReveal>
          <blockquote className="text-center">
            <p className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-snug">
              "Our mission is to make every school pickup safe, seamless, and
              stress-free."
            </p>
          </blockquote>
        </ScrollReveal>
        <div className="grid sm:grid-cols-3 gap-6 mt-16">
          {values.map((v, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="glass-card p-6 text-center card-hover">
                <div className="w-12 h-12 rounded-xl bg-brand/15 flex items-center justify-center mx-auto mb-4">
                  <v.icon size={22} className="text-brand-light" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  {v.title}
                </h3>
                <p className="text-sm text-muted-foreground">{v.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Wavy photo divider before team */}
      <WavyPhotoDivider imageUrl={mosaic4.src} height="h-[180px] sm:h-[250px]">
        <div className="text-center px-4">
          <p className="text-white font-display text-xl sm:text-2xl font-bold drop-shadow-lg">
            The people behind SafePickup
          </p>
        </div>
      </WavyPhotoDivider>

      {/* Team */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative">
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-brand-accent/10 blur-[100px] pointer-events-none" />
        <img
          src={mascotTurtle.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -left-4 top-20 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.5s" }}
        />

        <ScrollReveal className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-foreground">
            Meet the team
          </h2>
        </ScrollReveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map((t, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <div className="glass-card p-6 card-hover">
                <img
                  src={t.img.src}
                  alt={t.name}
                  loading="lazy"
                  width={200}
                  height={200}
                  className="w-14 h-14 rounded-full object-cover mb-4 ring-2 ring-brand/20"
                />
                <h3 className="font-semibold text-foreground">{t.name}</h3>
                <p className="text-xs text-brand-light font-medium mb-2">
                  {t.title}
                </p>
                <p className="text-sm text-muted-foreground">{t.bio}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Timeline */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto bg-card relative">
        <div className="absolute top-10 right-10 w-48 h-48 rounded-full bg-brand/10 blur-[80px] pointer-events-none" />
        <img
          src={cartoonGirlWave.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -right-8 bottom-8 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "1s" }}
        />

        <ScrollReveal className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-foreground">
            Our journey
          </h2>
        </ScrollReveal>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-8">
            {timeline.map((t, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="flex items-start gap-6 pl-4">
                  <div className="w-2 h-2 rounded-full bg-brand mt-2 shrink-0 -ml-1 relative z-10" />
                  <div>
                    <span className="font-mono text-sm text-brand font-semibold">
                      {t.year}
                    </span>
                    <p className="text-foreground text-sm mt-0.5">{t.event}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <WavySineDivider />
    </PublicLayout>
  );
}
