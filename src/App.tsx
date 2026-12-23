import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { LandingHero } from "./components/LandingHero";
import { Workspace } from "./components/Workspace";
import { ComparisonSection } from "./components/ComparisonSection";
import { HowItWorks } from "./components/HowItWorks";
import { PrivacyProof } from "./components/PrivacyProof";
import { UseCasesSection } from "./components/UseCasesSection";
import { PricingSection } from "./components/PricingSection";
import { FaqSection } from "./components/FaqSection";
import { Footer } from "./components/Footer";
import { LicenseModal } from "./components/LicenseModal";
import { LegalPages } from "./components/LegalPages";
import { getStoredLicense, type LicenseInfo } from "./lib/license";
import { loadSampleChat } from "./lib/sampleChat";
import type { ParseResult } from "./lib/whatsappParser";

const LEGAL_ROUTES = new Set(["/terms", "/privacy", "/refund"]);

function resolveRoute(): string {
  const hash = window.location.hash.replace(/^#/, "");
  if (LEGAL_ROUTES.has(hash)) return hash;
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (LEGAL_ROUTES.has(path)) return path;
  return "/";
}

export function App() {
  const [route, setRoute] = useState<string>(resolveRoute);
  const [license, setLicense] = useState<LicenseInfo>(() => getStoredLicense());
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  useEffect(() => {
    const onLocationChange = () => setRoute(resolveRoute());
    window.addEventListener("hashchange", onLocationChange);
    window.addEventListener("popstate", onLocationChange);
    return () => {
      window.removeEventListener("hashchange", onLocationChange);
      window.removeEventListener("popstate", onLocationChange);
    };
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "ChatFolio — WhatsApp Chat Export to Print-Ready PDF & CSV",
      "/terms": "Terms of Service — ChatFolio",
      "/privacy": "Privacy Policy — ChatFolio",
      "/refund": "Refund Policy — ChatFolio",
    };
    document.title = titles[route] ?? titles["/"];
  }, [route]);

  function navigate(target: string) {
    if (target === "/") {
      window.history.pushState({}, "", "/");
    } else {
      window.history.pushState({}, "", target);
    }
    if (window.location.hash) {
      window.history.replaceState({}, "", target === "/" ? "/" : target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLoadSample() {
    const sample = loadSampleChat();
    setParseResult(sample);
    if (route !== "/") navigate("/");
    setTimeout(() => {
      document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        tier={license.tier}
        currentRoute={route}
        onNavigate={navigate}
        onOpenLicenseModal={() => setLicenseModalOpen(true)}
      />

      {checkoutNotice && (
        <div className="no-print border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900">
          <span>{checkoutNotice}</span>
          <button
            type="button"
            onClick={() => setCheckoutNotice(null)}
            className="ml-3 font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1">
        {route === "/terms" ? (
          <LegalPages page="terms" onBack={() => navigate("/")} />
        ) : route === "/privacy" ? (
          <LegalPages page="privacy" onBack={() => navigate("/")} />
        ) : route === "/refund" ? (
          <LegalPages page="refund" onBack={() => navigate("/")} />
        ) : (
          <main>
            <LandingHero onLoadSample={handleLoadSample} />
            <Workspace
              tier={license.tier}
              parseResult={parseResult}
              onParsed={setParseResult}
              onLoadSample={handleLoadSample}
              onOpenLicenseModal={() => setLicenseModalOpen(true)}
            />
            <ComparisonSection />
            <HowItWorks />
            <PrivacyProof />
            <UseCasesSection />
            <PricingSection
              currentTier={license.tier}
              onOpenLicenseModal={() => setLicenseModalOpen(true)}
              onCheckoutPlaceholderClick={(tierName) => {
                setCheckoutNotice(
                  `Creem checkout for ${tierName} is ready as a placeholder until Creem approves the merchant account. You can test unlocking now with Activate License and a demo key from the README.`,
                );
                setLicenseModalOpen(true);
              }}
            />
            <FaqSection />
          </main>
        )}
      </div>

      <Footer onNavigate={navigate} />

      <LicenseModal
        open={licenseModalOpen}
        license={license}
        onClose={() => setLicenseModalOpen(false)}
        onLicenseChanged={(next) => setLicense(next)}
      />
    </div>
  );
}

export default App;
