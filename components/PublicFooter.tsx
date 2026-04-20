import Link from "next/link";
import logoImg from "@/public/assets/logo.png";

export function PublicFooter() {
  const columns = [
    {
      title: "Product",
      links: [
        { label: "Features", to: "/features" as const },
        { label: "Pricing", to: "/pricing" as const },
        { label: "For Schools", to: "/for-schools" as const },
        { label: "FAQs", to: "/faqs" as const },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", to: "/about" as const },
        { label: "Contact", to: "/contact" as const },
        { label: "Careers", to: "/about" as const },
        { label: "Press", to: "/about" as const },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Help Center", to: "/faqs" as const },
        { label: "Blog", to: "/about" as const },
        { label: "API Docs", to: "/features" as const },
        { label: "Status", to: "/contact" as const },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", to: "/about" as const },
        { label: "Terms of Service", to: "/about" as const },
        { label: "Cookie Policy", to: "/about" as const },
        { label: "FERPA Compliance", to: "/about" as const },
      ],
    },
  ];

  return (
    <footer className="relative border-t border-brand/20">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src={logoImg.src} alt="SafePickup" width={28} height={28} />
              <span className="font-display font-bold text-foreground">
                SafePickup
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Making every school pickup safe, seamless, and stress-free.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-sm text-foreground mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.to}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © 2026 SafePickup. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="/about"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/about"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
