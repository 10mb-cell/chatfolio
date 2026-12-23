import { describe, expect, it } from "vitest";
import { BRAND } from "../src/config/brand";
import { PRICING_TIERS, isPlaceholderCheckoutUrl } from "../src/config/pricing";

describe("Launch brand and Creem placeholders", () => {
  it("uses the confirmed ChatFolio operator, support email, and effective date", () => {
    expect(BRAND.name).toBe("ChatFolio");
    expect(BRAND.operatorName).toBe("Silas Lai");
    expect(BRAND.supportEmail).toBe("support@silaslai.loc.cc");
    expect(BRAND.domain).toBe("chatfolio.silaslai.loc.cc");
    expect(BRAND.siteUrl).toBe("https://chatfolio.silaslai.loc.cc");
    expect(BRAND.effectiveDate).toBe("December 23, 2026");
    expect(BRAND.complianceLong).toContain("WhatsApp LLC");
    expect(BRAND.complianceLong).toContain("Meta Platforms, Inc.");
    expect(BRAND.complianceLong).toContain("legal advice");
  });

  it("keeps $19 Personal and $29 Pro Creem checkout URLs as swap-ready placeholders", () => {
    const personal = PRICING_TIERS.find((tier) => tier.id === "personal");
    const pro = PRICING_TIERS.find((tier) => tier.id === "pro");
    expect(personal?.priceLabel).toBe("$19");
    expect(pro?.priceLabel).toBe("$29");
    expect(isPlaceholderCheckoutUrl(personal?.creemCheckoutUrl ?? null)).toBe(true);
    expect(isPlaceholderCheckoutUrl(pro?.creemCheckoutUrl ?? null)).toBe(true);
    expect(personal?.creemCheckoutUrl).toContain("TODO_PERSONAL_19_PRODUCT_ID");
    expect(pro?.creemCheckoutUrl).toContain("TODO_PRO_29_PRODUCT_ID");
  });
});
