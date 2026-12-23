import { BRAND } from "../config/brand";

interface FooterProps {
  onNavigate: (route: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="no-print border-t border-slate-200 bg-slate-950 py-12 text-slate-400">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-base font-bold text-white">{BRAND.name}</p>
            <p className="mt-1 text-xs text-slate-400">{BRAND.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-300">
            <button type="button" onClick={() => onNavigate("/terms")} className="hover:text-white">
              Terms of Service
            </button>
            <button type="button" onClick={() => onNavigate("/privacy")} className="hover:text-white">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigate("/refund")} className="hover:text-white">
              Refund Policy
            </button>
            <a href={`mailto:${BRAND.supportEmail}`} className="hover:text-white">
              Contact: {BRAND.supportEmail}
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-xs leading-relaxed text-slate-500">
          <p>{BRAND.complianceLong}</p>
          <p className="mt-2">
            © {new Date().getFullYear()} {BRAND.operatorName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
