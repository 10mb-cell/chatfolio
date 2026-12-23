import { BRAND } from "../config/brand";

const ROWS = [
  {
    label: "Privacy",
    raw: "Local, but unreadable",
    online: "Uploaded to third-party servers",
    ours: "100% local in your browser (0 bytes uploaded)",
  },
  {
    label: "Photos",
    raw: "Detached filenames (IMG-0412.jpg)",
    online: "Uploaded & merged on server",
    ours: "Embedded inline in chronological order",
  },
  {
    label: "Formatting",
    raw: "Raw plain-text wall",
    online: "Basic PDF",
    ours: "Clean chat bubbles, date dividers, page numbers & Exhibit headers",
  },
  {
    label: "Pricing",
    raw: "Free",
    online: "$7–$29 per single chat",
    ours: "$19 or $29 once — unlimited chats forever",
  },
];

export function ComparisonSection() {
  return (
    <section id="compare" className="no-print border-t border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            WhatsApp&apos;s built-in export is unreadable. Uploading private chats to a random server is worse.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            When you need to print messages for a landlord dispute, HR record, legal preparation, or family keepsake,
            the default <code>.txt</code> dump is a wall of broken timestamps and detached image filenames. And most
            online converters charge $7–$29 <em>per chat</em> while uploading your most private conversations to their
            servers.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3"> </th>
                <th className="px-4 py-3">Raw WhatsApp .txt Export</th>
                <th className="px-4 py-3">Online Per-Chat Converters</th>
                <th className="px-4 py-3 text-slate-900">{BRAND.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {ROWS.map((row) => (
                <tr key={row.label}>
                  <th className="px-4 py-3 font-semibold text-slate-900">{row.label}</th>
                  <td className="px-4 py-3 text-slate-600">{row.raw}</td>
                  <td className="px-4 py-3 text-slate-600">{row.online}</td>
                  <td className="px-4 py-3 font-medium text-emerald-800">{row.ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
