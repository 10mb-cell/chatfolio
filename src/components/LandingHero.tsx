import { ShieldCheck, Lock, FileDown, Sparkles, ArrowDown } from "lucide-react";

interface LandingHeroProps {
  onLoadSample: () => void;
}

export function LandingHero({ onLoadSample }: LandingHeroProps) {
  return (
    <section className="no-print relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50/70 to-slate-100/50">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs">
            <Lock className="h-3.5 w-3.5" />
            100% Browser-Local · Zero Server Uploads · One-Time Payment
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
            Turn Messy WhatsApp Exports Into Clean, Printable PDFs —{" "}
            <span className="text-emerald-700">Without Uploading a Single Message.</span>
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Drop your exported <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-sm font-semibold text-slate-800">.txt</code> or{" "}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-sm font-semibold text-slate-800">.zip</code> chat
            file into your browser and get a well-formatted PDF with inline photos, date filters, page numbers, and
            exhibit headers in seconds. Pay once, format unlimited chats.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#workspace"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:w-auto"
            >
              <FileDown className="h-4 w-4" />
              Preview Your Chat Free
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="#pricing"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 sm:w-auto"
            >
              See $19 / $29 Plans
            </a>
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Sparkles className="h-4 w-4" />
              Load Sample Chat
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Works offline in Chrome, Safari, Edge &amp; Firefox
            </span>
            <span>Handles iOS &amp; Android .txt and .zip exports with photos</span>
            <span>One-time payment — no subscriptions, no per-chat fees</span>
          </div>

          <p className="mx-auto mt-6 max-w-2xl rounded-lg border border-slate-200 bg-white/80 px-4 py-2.5 text-[11px] leading-relaxed text-slate-500">
            <strong>Scope &amp; Notice:</strong> ChatFolio only formats WhatsApp chat files that you personally export.
            It does not connect to WhatsApp accounts, and it does not provide legal advice or forensic certification.
          </p>
        </div>
      </div>
    </section>
  );
}
