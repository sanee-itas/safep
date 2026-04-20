"use client";
import { useState } from "react";
import { MessageCircle, Mail, Phone, CheckCircle2, MapPin } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider } from "@/components/CurvedDivider";
import mosaic4 from "@/public/assets/mosaic-4.jpg";
import mascotCat from "@/public/assets/mascot-cat.png";
import mascotFox from "@/public/assets/mascot-fox.png";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const contactMethods = [
    {
      icon: MessageCircle,
      title: "Live Chat",
      desc: "Chat with us now — average response under 2 minutes",
      color: "bg-brand/15 text-brand-light",
    },
    {
      icon: Mail,
      title: "Email",
      desc: "support@safepickup.com",
      color: "bg-brand-accent/15 text-brand-accent",
    },
    {
      icon: Phone,
      title: "Phone",
      desc: "Mon–Fri, 8am–6pm EST",
      color: "bg-brand-warn/15 text-brand-warn",
    },
  ];

  return (
    <PublicLayout>
      {/* Hero with background image */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src={mosaic4.src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />

        {/* Floating blobs */}
        <div className="absolute top-1/3 left-1/5 w-64 h-64 rounded-full bg-brand/15 blur-[120px] animate-float" />
        <div
          className="absolute bottom-1/4 right-1/3 w-48 h-48 rounded-full bg-brand-accent/15 blur-[100px] animate-float"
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
        </svg>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white animate-fade-up">
            Get in touch
          </h1>
          <p className="mt-4 text-lg text-white/75 max-w-xl mx-auto animate-fade-up-1">
            We typically respond within 2 business hours.
          </p>
        </div>
      </section>

      <WavySineDivider className="-mt-1" />

      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative">
        {/* Mascot */}
        <img
          src={mascotCat.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -left-4 bottom-16 w-24 sm:w-28 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.8s" }}
        />

        {/* Floating blob */}
        <div className="absolute top-10 right-10 w-48 h-48 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Left */}
          <div>
            <div className="space-y-4">
              {contactMethods.map((m, i) => (
                <ScrollReveal key={i} delay={i * 0.1}>
                  <div className="glass-card p-5 flex items-center gap-4 card-hover">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${m.color}`}
                    >
                      <m.icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground text-sm">
                        {m.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">{m.desc}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            <ScrollReveal delay={0.3} className="mt-10 glass-card p-6">
              <p className="text-sm text-muted-foreground mb-3">
                For schools and districts interested in a demo:
              </p>
              <button className="px-6 py-2.5 rounded-xl btn-shimmer text-foreground font-semibold text-sm btn-press">
                Schedule a Demo →
              </button>
            </ScrollReveal>
          </div>

          {/* Right — Contact Form */}
          <div>
            {submitted ? (
              <div className="glass-card p-12 text-center animate-scale-in">
                <div className="w-16 h-16 rounded-full bg-brand/15 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-brand" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-2">
                  Thanks for reaching out!
                </h3>
                <p className="text-sm text-muted-foreground">
                  We'll be in touch within 2 hours.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="glass-card p-8 space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="floating-label-group">
                    <input
                      type="text"
                      required
                      placeholder=" "
                      className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                    />
                    <label>Full Name *</label>
                  </div>
                  <div className="floating-label-group">
                    <input
                      type="email"
                      required
                      placeholder=" "
                      className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                    />
                    <label>Email Address *</label>
                  </div>
                </div>
                <div className="floating-label-group">
                  <input
                    type="text"
                    placeholder=" "
                    className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                  />
                  <label>School / Organization</label>
                </div>
                <select className="w-full px-4 py-3 rounded-xl bg-card border border-border text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-brand/30">
                  <option value="">Select your role</option>
                  <option>Parent</option>
                  <option>Teacher</option>
                  <option>School Admin</option>
                  <option>School District</option>
                  <option>Other</option>
                </select>
                <select className="w-full px-4 py-3 rounded-xl bg-card border border-border text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-brand/30">
                  <option value="">Select subject</option>
                  <option>General Inquiry</option>
                  <option>Demo Request</option>
                  <option>Billing</option>
                  <option>Technical Support</option>
                  <option>Partnership</option>
                </select>
                <textarea
                  rows={4}
                  placeholder="Your message..."
                  className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/30 resize-none"
                />
                <label className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    required
                    className="rounded border-border"
                  />
                  I agree to the Privacy Policy
                </label>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-semibold btn-shimmer text-foreground btn-press"
                >
                  Send Message →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Office strip */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-16 bg-card relative">
        <img
          src={mascotFox.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -right-4 -top-8 w-20 sm:w-24 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.6s" }}
        />
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand/15 flex items-center justify-center">
            <MapPin size={18} className="text-brand-light" />
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">
              Our Headquarters
            </p>
            <p className="text-xs text-muted-foreground">
              Austin, TX · Mon–Fri 8am–6pm CST
            </p>
          </div>
        </div>
      </section>

      <WavySineDivider />
    </PublicLayout>
  );
}
