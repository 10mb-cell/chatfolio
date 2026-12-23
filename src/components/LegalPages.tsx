import { ArrowLeft } from "lucide-react";
import { BRAND } from "../config/brand";

interface LegalPageProps {
  page: "terms" | "privacy" | "refund";
  onBack: () => void;
}

function MailLink() {
  return (
    <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-emerald-700 underline">
      {BRAND.supportEmail}
    </a>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <strong>{label}:</strong> {value}
    </p>
  );
}

export function LegalPages({ page, onBack }: LegalPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {BRAND.name}
      </button>

      <article className="max-w-none rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        {page === "terms" && (
          <div className="space-y-5 text-sm leading-relaxed text-slate-700">
            <h1 className="text-2xl font-extrabold text-slate-900">Terms of Service</h1>
            <div className="space-y-1 text-xs text-slate-500">
              <MetaLine label="Effective Date" value={BRAND.effectiveDate} />
              <MetaLine label="Product" value={`${BRAND.name} (${BRAND.siteUrl})`} />
              <MetaLine label="Operator" value={BRAND.operatorName} />
              <p>
                <strong>Contact:</strong> <MailLink />
              </p>
            </div>

            <p>
              By accessing or purchasing a license for {BRAND.name} (the &quot;Software&quot;), you agree to these
              Terms of Service.
            </p>

            <section>
              <h2 className="text-base font-bold text-slate-900">1. Description of Service</h2>
              <p className="mt-1">
                {BRAND.name} is a browser-based document formatting utility that converts standard{" "}
                <code>.txt</code> and <code>.zip</code> chat export files provided directly by you into formatted PDF
                and CSV documents. All file parsing and document rendering occur locally within your web browser.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">2. Permitted Use &amp; Strict Prohibitions</h2>
              <p className="mt-1">
                You may only use {BRAND.name} to format chat export files that you own or have lawful authorization
                to possess and export. You expressly agree that you will NOT use the Software to:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Monitor, intercept, scrape, extract, or access messages belonging to another person without their
                  lawful authorization;
                </li>
                <li>Alter, forge, or fabricate chat histories for fraudulent purposes;</li>
                <li>Violate any applicable local, national, or international law or privacy regulation.</li>
              </ul>
              <p className="mt-2">
                {BRAND.name} does not connect to any messaging accounts, does not bypass device security, and does
                not provide surveillance or monitoring capabilities.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">3. No Legal Advice or Forensic Certification</h2>
              <p className="mt-1">
                {BRAND.name} is strictly a visual formatting and printing tool. We do not provide legal advice,
                forensic verification, or certification of authenticity. Output files are generated solely from the
                text and media files you supply. If you intend to use formatted documents in legal, regulatory, or
                workplace proceedings, you are responsible for retaining your original source files and consulting a
                qualified legal professional.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">4. Non-Affiliation Disclaimer</h2>
              <p className="mt-1">
                {BRAND.name} is an independent product and is not affiliated with, endorsed by, authorized by, or
                associated with WhatsApp LLC or Meta Platforms, Inc. All third-party product names and trademarks
                belong to their respective owners and are used solely for descriptive compatibility purposes.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">5. License Grant &amp; Payments</h2>
              <p className="mt-1">
                Payments, tax collection, and invoicing are processed by our Merchant of Record, <strong>Creem</strong>{" "}
                (creem.io). Upon completing a one-time purchase of the Personal or Pro plan, you are granted a
                non-exclusive, non-transferable, personal or internal business license to use the unlocked features of
                the Software. You may not resell, redistribute, or publicly share your license key.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">6. Refunds</h2>
              <p className="mt-1">
                Purchases are covered by our 14-day Refund Policy available at{" "}
                <a href="/refund" className="font-semibold text-emerald-700 underline">
                  {BRAND.siteUrl}/refund
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">7. Disclaimer of Warranties &amp; Limitation of Liability</h2>
              <p className="mt-1">
                The Software is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind.
                Because all processing happens locally on your device, you are solely responsible for backing up your
                original files and verifying output accuracy before relying on any exported PDF or CSV. To the maximum
                extent permitted by law, {BRAND.operatorName}&apos;s total liability for any claim arising out of or
                relating to the Software shall not exceed the amount you paid for your license.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">8. Changes &amp; Contact</h2>
              <p className="mt-1">
                We may update these Terms from time to time by posting a revised version on this page. For questions,
                contact us at <MailLink />.
              </p>
            </section>
          </div>
        )}

        {page === "privacy" && (
          <div className="space-y-5 text-sm leading-relaxed text-slate-700">
            <h1 className="text-2xl font-extrabold text-slate-900">Privacy Policy</h1>
            <div className="space-y-1 text-xs text-slate-500">
              <MetaLine label="Effective Date" value={BRAND.effectiveDate} />
              <MetaLine label="Product" value={`${BRAND.name} (${BRAND.siteUrl})`} />
              <MetaLine label="Operator" value={BRAND.operatorName} />
              <p>
                <strong>Contact:</strong> <MailLink />
              </p>
            </div>

            <p>Your privacy is the core reason {BRAND.name} exists. This Privacy Policy explains how we handle your data.</p>

            <section>
              <h2 className="text-base font-bold text-slate-900">1. Your Chat Files &amp; Media Never Leave Your Device</h2>
              <p className="mt-1">
                {BRAND.name} processes your <code>.txt</code> and <code>.zip</code> chat exports{" "}
                <strong>100% locally inside your web browser</strong>.
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  We do <strong>not</strong> upload your chat logs, messages, names, timestamps, or photos to our
                  servers or any third-party servers.
                </li>
                <li>
                  We do <strong>not</strong> store, read, log, or train AI models on your files.
                </li>
                <li>When you close or refresh the browser tab, your loaded chat data is cleared from browser memory.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">2. Information We Collect (Purchases &amp; Support Only)</h2>
              <p className="mt-1">
                Because we do not operate user accounts or cloud storage, we collect only the minimal data required to
                process your purchase and support you:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <strong>Order &amp; License Data (via Creem)</strong>: When you buy a Personal or Pro license, our
                  Merchant of Record, <strong>Creem</strong> (creem.io), processes your payment, billing details, and
                  applicable taxes. We receive your email address, order ID, plan tier, and license key status so we
                  can validate your license and provide customer support. We never see or store your credit card
                  number.
                </li>
                <li>
                  <strong>License Validation</strong>: When you enter your license key in the app, the browser sends
                  only your license key to verify its validity and saves the unlocked state in your browser&apos;s
                  local storage (<code>localStorage</code>).
                </li>
                <li>
                  <strong>Support Emails</strong>: If you email <MailLink />, we use your message solely to respond to
                  your request. Please do not email us sensitive private chat exports unless specifically needed to
                  troubleshoot a formatting bug (and always redact personal information first).
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">3. Cookies &amp; Analytics</h2>
              <p className="mt-1">
                We do not use invasive cross-site advertising trackers. We may use privacy-friendly, cookie-free
                aggregate pageview metrics (such as page visits and referral source) solely to understand website
                traffic. Local browser storage (<code>localStorage</code>) is used only to remember your license unlock
                status and UI preferences.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">4. Data Retention &amp; Your Rights</h2>
              <p className="mt-1">
                Order and support records are retained only as long as needed for license verification, tax/accounting
                compliance, and customer support. You may request access to or deletion of your support correspondence
                at any time by emailing <MailLink />.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">5. Contact</h2>
              <p className="mt-1">
                If you have any privacy questions, contact {BRAND.operatorName} at <MailLink />.
              </p>
            </section>
          </div>
        )}

        {page === "refund" && (
          <div className="space-y-5 text-sm leading-relaxed text-slate-700">
            <h1 className="text-2xl font-extrabold text-slate-900">Refund Policy</h1>
            <div className="space-y-1 text-xs text-slate-500">
              <MetaLine label="Effective Date" value={BRAND.effectiveDate} />
              <MetaLine label="Product" value={`${BRAND.name} (${BRAND.siteUrl})`} />
              <p>
                <strong>Contact:</strong> <MailLink />
              </p>
            </div>

            <p>We want you to be completely confident before and after purchasing {BRAND.name}.</p>

            <section>
              <h2 className="text-base font-bold text-slate-900">1. Try Free Before You Buy</h2>
              <p className="mt-1">
                You can test {BRAND.name} with your own <code>.txt</code> or <code>.zip</code> chat export using our
                Free Preview before purchasing a license.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">2. 14-Day Money-Back Guarantee</h2>
              <p className="mt-1">
                If you purchase a Personal ($19) or Pro ($29) license and are not satisfied for any reason — including
                if your specific chat export format does not parse as expected — you may request a{" "}
                <strong>full refund within 14 calendar days</strong> of your purchase date.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">3. How to Request a Refund</h2>
              <p className="mt-1">
                Email <MailLink /> with:
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>The email address used at checkout, and</li>
                <li>Your Creem Order ID (found in your receipt email).</li>
              </ol>
              <p className="mt-2">
                We review and process refund requests within <strong>2 business days</strong>. Approved refunds are
                issued back to your original payment method through our Merchant of Record, <strong>Creem</strong>{" "}
                (creem.io). Depending on your bank or card issuer, funds typically appear within 5–10 business days.
              </p>
              <p className="mt-2">Once a refund is issued, the associated license key will be deactivated.</p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">4. Contact</h2>
              <p className="mt-1">
                Questions about your order or billing? Reach us anytime at <MailLink />.
              </p>
            </section>
          </div>
        )}
      </article>
    </main>
  );
}
