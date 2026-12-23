import { BRAND } from "../config/brand";

const FAQS = [
  {
    q: "Are my chat files or photos ever uploaded to a server?",
    a: "Never. All parsing, photo embedding, filtering, and PDF generation happen strictly inside your local web browser. Once the page loads, you can even turn off your internet connection and convert your files offline.",
  },
  {
    q: "Does this work with both iPhone (iOS) and Android exports?",
    a: `Yes. ${BRAND.name} automatically detects common iOS and Android WhatsApp export formats, including US, UK, and European date styles, 12-hour and 24-hour timestamps, and both .txt (text-only) and .zip (with media) files.`,
  },
  {
    q: "Can I check if my file works before paying?",
    a: "Yes. Drop your file into the Free Preview to inspect the formatted chat and export a sample before buying a license.",
  },
  {
    q: `Is ${BRAND.name} affiliated with WhatsApp or Meta?`,
    a: `No. ${BRAND.name} is an independent formatting utility created by ${BRAND.operatorName}. It only formats standard .txt and .zip files that you export yourself using WhatsApp's built-in Export Chat feature. It does not connect to WhatsApp accounts or access anyone else's messages.`,
  },
  {
    q: "Does the generated PDF count as legally certified evidence?",
    a: `${BRAND.name} is a document formatting tool, not a legal service or forensic certification provider. While clean timestamps, embedded photos, and exhibit numbering make chats far easier to review and print, admissibility rules vary by jurisdiction — always keep your original exported .zip/.txt files and consult a qualified attorney for legal proceedings.`,
  },
  {
    q: "Is this really a one-time payment?",
    a: "Yes. You pay once ($19 for Personal or $29 for Pro) and receive a license key by email. There are no subscriptions, renewals, or per-chat limits.",
  },
  {
    q: "What if it doesn't work with my export file?",
    a: `Every purchase is backed by our 14-day money-back guarantee. Email ${BRAND.supportEmail} with your order ID and we'll help fix the format issue or issue a full refund.`,
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="no-print border-t border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/40">
          {FAQS.map((item) => (
            <div key={item.q} className="p-6">
              <h3 className="text-base font-bold text-slate-900">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
