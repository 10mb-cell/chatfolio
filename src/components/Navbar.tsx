import { useState } from "react";
import { ShieldCheck, KeyRound, FileText, Menu, X } from "lucide-react";
import { BRAND } from "../config/brand";
import type { PlanTier } from "../config/pricing";

interface NavbarProps {
  tier: PlanTier;
  currentRoute: string;
  onNavigate: (route: string) => void;
  onOpenLicenseModal: () => void;
}

const HOME_LINKS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#privacy-proof", label: "Privacy" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ tier, currentRoute, onNavigate, onOpenLicenseModal }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const tierBadge =
    tier === "pro"
      ? { label: "Pro Unlocked", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
      : tier === "personal"
        ? { label: "Personal Unlocked", cls: "bg-blue-50 text-blue-700 border-blue-200" }
        : { label: "Activate License", cls: "bg-white text-slate-700 border-slate-300 hover:bg-slate-50" };

  function goHomeSection(href: string) {
    setMenuOpen(false);
    if (currentRoute !== "/") {
      onNavigate("/");
      window.setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">{BRAND.name}</span>
              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                0-Byte Upload
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 md:block">Local WhatsApp to PDF &amp; CSV</p>
          </div>
        </button>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {currentRoute === "/" ? (
            HOME_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-slate-900">
                {link.label}
              </a>
            ))
          ) : (
            <button type="button" onClick={() => onNavigate("/")} className="hover:text-slate-900">
              Back to Converter
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#workspace"
            onClick={(event) => {
              if (currentRoute !== "/") {
                event.preventDefault();
                goHomeSection("#workspace");
              }
            }}
            className="hidden rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 sm:inline-flex"
          >
            Try Free Preview
          </a>
          <button
            type="button"
            onClick={onOpenLicenseModal}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${tierBadge.cls}`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{tierBadge.label}</span>
            <span className="sm:hidden">License</span>
          </button>
          <button
            type="button"
            className="inline-flex rounded-lg border border-slate-300 p-1.5 text-slate-700 md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            {HOME_LINKS.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => goHomeSection(link.href)}
                className="text-left hover:text-slate-900"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goHomeSection("#workspace")}
              className="rounded-lg bg-slate-900 px-3 py-2 text-left text-xs font-semibold text-white"
            >
              Try Free Preview
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
