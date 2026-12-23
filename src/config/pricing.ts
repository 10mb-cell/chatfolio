export type PlanTier = "free" | "personal" | "pro";

export interface PricingTierConfig {
  id: PlanTier;
  name: string;
  priceLabel: string;
  billingNote: string;
  badge?: string;
  description: string;
  features: string[];
  /**
   * TODO(Silas): Replace placeholder Creem checkout URLs with live Creem product links
   * once your Creem account & products are approved.
   */
  creemCheckoutUrl: string | null;
}

export const FREE_TIER_LIMITS = {
  maxMessages: 50,
  watermarkText: "CHATFOLIO FREE PREVIEW — UNLOCK UNLIMITED CLEAN EXPORTS AT CHATFOLIO.SILASLAI.LOC.CC",
} as const;

export const PRICING_TIERS: PricingTierConfig[] = [
  {
    id: "free",
    name: "Free Preview",
    priceLabel: "$0",
    billingNote: "Try locally, no account needed",
    description: "Test with your own .txt or .zip file locally.",
    features: [
      "Test with your own .txt or .zip file locally",
      "Instant on-screen formatted preview",
      "Export first 50 messages (with subtle watermark)",
      "100% local browser processing (0 bytes uploaded)",
    ],
    creemCheckoutUrl: null,
  },
  {
    id: "personal",
    name: "Personal",
    priceLabel: "$19",
    billingNote: "One-time purchase • No subscription",
    description: "Best for personal archives, keepsakes, and single disputes.",
    features: [
      "Unlimited chats & unlimited messages",
      "Inline photo embedding from .zip exports",
      "Clean, watermark-free PDF export",
      "Structured CSV export",
      "Date range filtering",
      "Lifetime access, no subscription",
    ],
    // TODO(Silas): Replace with your live Creem Personal ($19) checkout URL
    creemCheckoutUrl: "https://www.creem.io/checkout/TODO_PERSONAL_19_PRODUCT_ID",
  },
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$29",
    billingNote: "One-time purchase • Lifetime updates",
    badge: "Most Popular",
    description: "Best for attorneys, paralegals, multi-chat cases, and business records.",
    features: [
      "Everything in Personal",
      "Custom Exhibit / Document Headers & cover page",
      "Sequential page numbering",
      "Participant & keyword filtering",
      "Formal Table and Chat Bubbles layouts",
      "Lifetime access + all V1 updates",
    ],
    // TODO(Silas): Replace with your live Creem Pro ($29) checkout URL
    creemCheckoutUrl: "https://www.creem.io/checkout/TODO_PRO_29_PRODUCT_ID",
  },
];

export function isPlaceholderCheckoutUrl(url: string | null): boolean {
  if (!url) return true;
  return url.includes("TODO_");
}
