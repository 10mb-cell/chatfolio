import { ShieldCheck, WifiOff, Cpu, EyeOff } from "lucide-react";
import { BRAND } from "../config/brand";

const PILLARS = [
  {
    icon: Cpu,
    title: "Runs in local browser memory",
    body: `${BRAND.name} has no database storing your chats, no server processing your files, and no AI reading your conversations.`,
  },
  {
    icon: WifiOff,
    title: "Verify it yourself",
    body: "Open your browser's Developer Tools (Network tab) or disconnect your Wi-Fi before dropping your .zip file. You'll see 0 bytes uploaded while your PDF is generated.",
  },
  {
    icon: EyeOff,
    title: "Cleared when you close the tab",
    body: "Your messages and images stay in volatile browser memory and vanish the moment you close or refresh the tab.",
  },
];

export function PrivacyProof() {
  return (
    <section id="privacy-proof" className="no-print border-t border-slate-200 bg-slate-900 py-16 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Zero-Upload Guarantee
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Your messages never leave your device. Verify it yourself.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {BRAND.name} runs entirely inside your browser&apos;s local memory. We have no database storing your
              chats, no server processing your files, and no AI reading your conversations.
            </p>
            <p className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-100">
              <strong>Want proof?</strong> Open your browser&apos;s Developer Tools (Network tab) or disconnect your
              Wi-Fi before dropping your .zip file. You&apos;ll see <strong>0 bytes uploaded</strong> while your PDF
              is generated.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="rounded-2xl border border-slate-800 bg-slate-800/50 p-6">
                <Icon className="h-6 w-6 text-emerald-400" />
                <h3 className="mt-4 text-base font-bold text-white">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{pillar.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
