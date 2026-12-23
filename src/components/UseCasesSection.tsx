const USE_CASES = [
  {
    title: "Disputes & Legal Preparation",
    body: "Organize landlord, contractor, workplace, or family correspondence with clean timestamps, date filters, and sequential page/exhibit headers ready to hand to your attorney.",
  },
  {
    title: "Business & Client Records",
    body: "Archive project approvals, quotes, and client sign-offs as searchable PDFs and CSV spreadsheets.",
  },
  {
    title: "Personal Keepsakes",
    body: "Preserve years of messages and photos with loved ones in a clean, readable book-style PDF you own forever.",
  },
];

export function UseCasesSection() {
  return (
    <section id="use-cases" className="no-print border-t border-slate-200 bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Built For Real-World Use Cases
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {USE_CASES.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
