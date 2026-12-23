import { Check, KeyRound, ExternalLink, Info } from "lucide-react";
import { PRICING_TIERS, isPlaceholderCheckoutUrl, type PlanTier } from "../config/pricing";

interface PricingSectionProps {
  currentTier: PlanTier;
  onOpenLicenseModal: () => void;
  onCheckoutPlaceholderClick: (tierName: string) => void;
}

export function PricingSection({
  currentTier,
  onOpenLicenseModal,
  onCheckoutPlaceholderClick,
}: PricingSectionProps) {
  return (
    <section id="pricing" className="no-print border-t border-slate-200 bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pay once. Format unlimited chats.
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Other tools charge up to $29 for a single chat. Unlock ChatFolio once and use it as many times as you need.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const isCurrent = currentTier === tier.id;
            const isPro = tier.id === "pro";
            const isPersonal = tier.id === "personal";
            const placeholder = isPlaceholderCheckoutUrl(tier.creemCheckoutUrl);

            return (
              <div
                key={tier.id}
                className={`relative flex flex-col rounded-2xl border p-6 shadow-xs ${
                  isPro
                    ? "border-slate-900 bg-white ring-1 ring-slate-900"
                    : isPersonal
                      ? "border-emerald-300 bg-white"
                      : "border-slate-200 bg-white"
                }`}
              >
                {tier.badge && (
                  <span
                    className={`mb-3 inline-flex w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isPro ? "bg-slate-900 text-white" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {tier.badge}
                  </span>
                )}

                <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-900">{tier.priceLabel}</span>
                  <span className="text-xs text-slate-500">{tier.billingNote}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{tier.description}</p>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {tier.id === "free" ? (
                    <a
                      href="#workspace"
                      className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
                    >
                      {isCurrent ? "Current Plan — Use Converter" : "Try Free Now"}
                    </a>
                  ) : isCurrent ? (
                    <div className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                      Unlocked on This Browser
                    </div>
                  ) : placeholder ? (
                    <button
                      type="button"
                      onClick={() => onCheckoutPlaceholderClick(tier.name)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isPro
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      Get {tier.name} — {tier.priceLabel}
                    </button>
                  ) : (
                    <a
                      href={tier.creemCheckoutUrl ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isPro
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      Get {tier.name} — {tier.priceLabel}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <Info className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Secure checkout powered by Creem. 14-day money-back guarantee. No recurring charges. Already purchased a
              license key? Activate it locally in your browser in one click.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenLicenseModal}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Enter License Key
          </button>
        </div>
      </div>
    </section>
  );
}
