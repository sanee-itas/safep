"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, MessageCircle, Mail } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WavySineDivider } from "@/components/CurvedDivider";
import mosaic5 from "@/public/assets/mosaic-5.jpg";
import mascotDog from "@/public/assets/mascot-dog.png";
import mascotOwl from "@/public/assets/mascot-owl.png";

const categories: Record<string, { q: string; a: string }[]> = {
  General: [
    {
      q: "What is SafePickup and how does it work?",
      a: "SafePickup is a real-time school dismissal management platform. Schools manage a live dismissal queue while parents announce pickups and receive QR verification codes through the app.",
    },
    {
      q: "Which devices and operating systems are supported?",
      a: "SafePickup works on any modern browser — iOS, Android, Windows, Mac, and Chromebook. No app download required for parents.",
    },
    {
      q: "How quickly can a school get set up?",
      a: "Most schools are fully operational within 1-2 days. Our onboarding team helps import student rosters and train staff.",
    },
    {
      q: "Is there a free trial?",
      a: "Yes! Our Starter plan is free forever for up to 100 students. Paid plans come with a 14-day free trial.",
    },
    {
      q: "What languages does the app support?",
      a: "Currently English and Spanish, with French, Mandarin, and Arabic coming soon.",
    },
  ],
  "For Schools": [
    {
      q: "How do we import our student roster?",
      a: "Upload a CSV file or connect directly with popular SIS platforms like PowerSchool, Infinite Campus, and Skyward.",
    },
    {
      q: "Can multiple staff members manage dismissal at once?",
      a: "Absolutely. Assign roles like Principal, Teacher, or Gate Attendant with different permission levels.",
    },
    {
      q: "Does SafePickup integrate with our SIS?",
      a: "Yes — we integrate with PowerSchool, Infinite Campus, Skyward, and more. Contact us for custom integrations.",
    },
    {
      q: "What happens if a parent doesn't have a smartphone?",
      a: "Parents can use any web browser. Schools can also print physical pickup cards with QR codes.",
    },
    {
      q: "How do we handle substitute teachers?",
      a: "Admins can grant temporary access to substitutes that auto-expires at the end of the day.",
    },
  ],
  "For Parents": [
    {
      q: "How do I add my child to my account?",
      a: "Your school will send you an invitation link. Click it, verify your identity, and your child is automatically linked.",
    },
    {
      q: "Can I add multiple authorized guardians?",
      a: "Yes, you can add unlimited authorized pickup persons — grandparents, nannies, family friends, etc.",
    },
    {
      q: "What if I need to pick up my child early?",
      a: 'Use the "Early Pickup" feature in the app. The school will be notified and prepare your child.',
    },
    {
      q: "Will I be notified when my child is released?",
      a: "Yes — you receive an instant push notification and email the moment your child is released.",
    },
    {
      q: "What if I lose my pickup QR code?",
      a: "Open the app to generate a new code instantly. You can also use the 6-digit backup code shown on screen.",
    },
  ],
  "Security & Privacy": [
    {
      q: "Is student data safe?",
      a: "Yes. We are FERPA and COPPA compliant, SOC 2 Type II certified, and use AES-256 encryption at rest and in transit.",
    },
    {
      q: "Who can see my child's information?",
      a: "Only authorized school staff and linked guardians. We never share data with third parties.",
    },
    {
      q: "Is the platform SOC 2 certified?",
      a: "Yes, SafePickup holds SOC 2 Type II certification, audited annually by an independent firm.",
    },
    {
      q: "How long is data retained?",
      a: "Pickup history is retained for 3 years by default. Schools can configure retention policies to meet local requirements.",
    },
  ],
};

export default function FAQsPage() {
  const [activeTab, setActiveTab] = useState("General");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const tabs = Object.keys(categories);
  const filtered = categories[activeTab]!.filter(
    (f) =>
      !search ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <PublicLayout>
      {/* Hero with background image */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <img
          src={mosaic5.src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

        {/* Floating blobs */}
        <div className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full bg-brand/15 blur-[120px] animate-float" />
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

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white animate-fade-up">
            Frequently Asked Questions
          </h1>
          <div className="mt-8 relative max-w-md mx-auto animate-fade-up-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50"
            />
            <input
              type="text"
              placeholder="Search all questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-brand/30 backdrop-blur-sm"
            />
          </div>
        </div>
      </section>

      <WavySineDivider className="-mt-1" />

      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto py-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => {
                setActiveTab(t);
                setOpenIndex(null);
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all btn-press ${activeTab === t ? "bg-brand text-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pb-16 relative">
        {/* Floating blob */}
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-brand/8 blur-[80px] pointer-events-none" />
        <img
          src={mascotOwl.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -left-16 top-1/3 w-20 sm:w-24 animate-float drop-shadow-2xl hidden xl:block opacity-75"
          style={{ animationDelay: "0.7s" }}
        />

        <div className="space-y-2">
          {filtered.map((f, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className={`glass-card overflow-hidden transition-all ${isOpen ? "border-l-2 border-brand/50" : ""}`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="font-medium text-foreground text-sm pr-4">
                    {f.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-300"
                  style={{
                    maxHeight: isOpen ? "200px" : "0",
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                    {f.a}
                  </p>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              No questions match your search.
            </p>
          )}
        </div>
      </section>

      <WavySineDivider className="bg-card -mt-1" />

      {/* Still have questions — with mascot */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto py-24 bg-card relative">
        <img
          src={mascotDog.src}
          alt=""
          loading="lazy"
          width={512}
          height={512}
          className="absolute -right-4 top-16 w-24 sm:w-28 animate-float drop-shadow-2xl hidden lg:block opacity-80"
          style={{ animationDelay: "0.5s" }}
        />

        <div className="glass-card p-8 text-center">
          <h3 className="font-display text-xl font-bold text-foreground mb-2">
            Still have questions?
          </h3>
          <p className="text-sm text-muted-foreground mb-6">
            Can't find what you're looking for? Our team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl btn-shimmer text-foreground font-semibold text-sm btn-press"
            >
              <MessageCircle size={16} /> Chat with Support
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-foreground/15 text-foreground font-medium text-sm btn-press hover:bg-foreground/5 transition-colors"
            >
              <Mail size={16} /> Contact Us
            </Link>
          </div>
        </div>
      </section>

      <WavySineDivider />
    </PublicLayout>
  );
}
