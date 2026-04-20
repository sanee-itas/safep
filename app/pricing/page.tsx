"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider } from "@/components/CurvedDivider";
import mascotBear from "@/public/assets/mascot-bear.png";
import mascotPenguin from "@/public/assets/mascot-penguin.png";

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Starter",
      desc: "For small schools just getting started",
      price: { monthly: 0, annual: 0 },
      cta: "Get Started Free",
      ctaStyle:
        "border border-foreground/15 text-foreground hover:bg-foreground/5",
      features: [
        "Up to 100 students",
        "Basic pickup announcements",
        "Parent mobile app access",
        "Email support",
      ],
      popular: false,
    },
    {
      name: "School",
      desc: "For growing schools that need reliability",
      price: { monthly: 149, annual: 119 },
      cta: "Start Free Trial →",
      ctaStyle: "btn-shimmer text-foreground",
      features: [
        "Unlimited students",
        "Real-time dismissal dashboard",
        "QR code pickup verification",
        "Multi-guardian support",
        "SMS + push notifications",
        "Analytics & reporting",
        "Priority support",
      ],
      popular: true,
    },
    {
      name: "District",
      desc: "For school districts and large campuses",
      price: { monthly: -1, annual: -1 },
      cta: "Contact Sales →",
      ctaStyle:
        "border border-foreground/15 text-foreground hover:bg-foreground/5",
      features: [
        "Multi-school management",
        "SSO / Active Directory",
        "Custom branding",
        "Dedicated account manager",
        "SLA guarantee",
        "API access",
        "FERPA & COPPA compliance",
      ],
      popular: false,
    },
  ];

  const comparisonRows = [
    { feature: "Students", free: "100", pro: "Unlimited", ent: "Unlimited" },
    { feature: "Pickup Announcements", free: true, pro: true, ent: true },
    { feature: "Parent App", free: true, pro: true, ent: true },
    { feature: "Real-time Dashboard", free: false, pro: true, ent: true },
    { feature: "QR Verification", free: false, pro: true, ent: true },
    { feature: "Multi-Guardian", free: false, pro: true, ent: true },
    { feature: "SMS Notifications", free: false, pro: true, ent: true },
    { feature: "Analytics", free: false, pro: true, ent: true },
    { feature: "Multi-School", free: false, pro: false, ent: true },
    { feature: "SSO / AD", free: false, pro: false, ent: true },
    { feature: "Custom Branding", free: false, pro: false, ent: true },
    { feature: "API Access", free: false, pro: false, ent: true },
    { feature: "SLA", free: false, pro: false, ent: true },
  ];

  const faqs = [
    {
      q: "Can I switch plans later?",
      a: "Yes, you can upgrade or downgrade at any time. Changes take effect immediately.",
    },
    {
      q: "Is there a contract?",
      a: "No, all plans are month-to-month. Cancel anytime with no penalties.",
    },
    {
      q: "Do you offer nonprofit discounts?",
      a: "Yes! Contact us for special pricing for nonprofit and Title I schools.",
    },
    {
      q: "What payment methods do you accept?",
      a: "All major credit cards. Enterprise plans can pay by invoice.",
    },
  ];

  return (
    <PublicLayout>
      {/* Hero with animated gradient mesh */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 gradient-mesh-animated opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 to-background" />

        {/* Floating blobs */}
        <div className="absolute top-1/4 left-1/5 w-72 h-72 rounded-full bg-brand/15 blur-[120px] animate-float" />
        <div
          className="absolute bottom-1/3 right-1/4 w-56 h-56 rounded-full bg-brand-accent/15 blur-[100px] animate-float"
          style={{ animationDelay: "1.5s" }}
        />

        {/* SVG curves */}
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
        >
          <path
            d="M-100,300 C200,150 400,350 700,200 S1200,100 1540,250"
            fill="none"
            stroke="rgba(93,202,165,0.4)"
            strokeWidth="2"
          />
          <path
            d="M-50,350 C250,200 450,400 750,250 S1250,150 1540,300"
            fill="none"
            stroke="rgba(55,138,221,0.3)"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground animate-fade-up">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto animate-fade-up-1">
            Whether you're a single classroom or a whole district, we have a
            plan that fits.
          </p>
          <div className="mt-8 inline-flex items-center gap-3 animate-fade-up-2">
            <span
              className={`text-sm font-medium ${!annual ? "text-foreground" : "text-muted-foreground"}`}
            >
              Monthly
            </span>
            <button
              onClick={() => setAnnual(!annual)}
              className={`relative w-12 h-6 rounded-full transition-colors ${annual ? "bg-brand" : "bg-muted"}`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground shadow transition-transform ${annual ? "translate-x-6" : "translate-x-0.5"}`}
              />
            </button>
            <span
              className={`text-sm font-medium ${annual ? "text-foreground" : "text-muted-foreground"}`}
            >
              Annual
            </span>
            {annual && (
              <span className="px-2 py-0.5 rounded-full bg-brand/15 text-brand-light text-xs font-medium">
                Save 20%
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-24 relative">
        <img
          src={mascotPenguin.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -left-8 top-1/2 -translate-y-1/2 w-20 sm:w-24 animate-float drop-shadow-2xl hidden xl:block opacity-75"
          style={{ animationDelay: "0.8s" }}
        />
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div
                className={`relative rounded-2xl p-6 h-full flex flex-col ${p.popular ? "glass-card border-brand/30 shadow-lg shadow-brand/10" : "glass-card"}`}
              >
                {p.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-brand-warn text-xs font-semibold text-background">
                    Most Popular
                  </div>
                )}
                <h3 className="font-display text-xl font-bold text-foreground">
                  {p.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {p.desc}
                </p>
                <div className="mb-6">
                  {p.price.monthly === -1 ? (
                    <span className="font-display text-4xl font-bold text-foreground">
                      Custom
                    </span>
                  ) : (
                    <>
                      <span className="font-display text-4xl font-bold text-foreground">
                        ${annual ? p.price.annual : p.price.monthly}
                      </span>
                      {p.price.monthly > 0 && (
                        <span className="text-muted-foreground text-sm">
                          /mo
                        </span>
                      )}
                    </>
                  )}
                </div>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {p.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <Check size={14} className="text-brand shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block w-full py-3 rounded-xl text-center font-semibold text-sm btn-press transition-colors ${p.ctaStyle}`}
                >
                  {p.cta}
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Comparison table */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto py-24 bg-card relative">
        <div className="absolute top-10 left-10 w-48 h-48 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />

        <ScrollReveal className="text-center mb-12">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Compare plans
          </h2>
        </ScrollReveal>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Feature
                </th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">
                  Starter
                </th>
                <th className="text-center py-3 px-4 font-medium text-brand">
                  School
                </th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">
                  District
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((r, i) => (
                <tr
                  key={i}
                  className={`border-b border-border ${i % 2 === 0 ? "bg-muted/30" : ""}`}
                >
                  <td className="py-3 px-4 text-foreground">{r.feature}</td>
                  {[r.free, r.pro, r.ent].map((v, j) => (
                    <td key={j} className="text-center py-3 px-4">
                      {typeof v === "string" ? (
                        <span className="text-foreground text-xs">{v}</span>
                      ) : v ? (
                        <Check size={16} className="text-brand inline" />
                      ) : (
                        <Minus
                          size={16}
                          className="text-muted-foreground/40 inline"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <WavySineDivider />

      {/* FAQ strip + mascot */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto py-24 relative">
        <img
          src={mascotBear.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -right-8 top-16 w-24 sm:w-28 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.5s" }}
        />

        <ScrollReveal className="text-center mb-8">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Common questions
          </h2>
        </ScrollReveal>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <div className="glass-card p-5">
                <h4 className="font-semibold text-foreground text-sm">{f.q}</h4>
                <p className="text-sm text-muted-foreground mt-1">{f.a}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
