import { Smartphone, FolderUp, Printer } from "lucide-react";
import { BRAND } from "../config/brand";

const STEPS = [
  {
    step: "01",
    icon: Smartphone,
    title: "Export your chat from WhatsApp",
    body: "Open the chat on iPhone or Android, tap Export Chat, and save the .zip (with media) or .txt file to your computer.",
  },
  {
    step: "02",
    icon: FolderUp,
    title: `Drop it into ${BRAND.name}`,
    body: "Drag your file into the browser window. Everything parses locally in seconds — test your layout with the free preview first.",
  },
  {
    step: "03",
    icon: Printer,
    title: "Filter, customize & download",
    body: "Pick your date range, add page numbers or an Exhibit header (Pro), and save your print-ready PDF or CSV straight to your device.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="no-print border-t border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From raw export to print-ready PDF in under a minute.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-400">STEP {item.step}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
