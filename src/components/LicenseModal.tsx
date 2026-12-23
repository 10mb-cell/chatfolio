import { useState } from "react";
import { X, KeyRound, CheckCircle2, RotateCcw } from "lucide-react";
import { clearLicense, saveLicenseKey, type LicenseInfo } from "../lib/license";

interface LicenseModalProps {
  open: boolean;
  license: LicenseInfo;
  onClose: () => void;
  onLicenseChanged: (next: LicenseInfo) => void;
}

export function LicenseModal({ open, license, onClose, onLicenseChanged }: LicenseModalProps) {
  const [inputKey, setInputKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const res = saveLicenseKey(inputKey);
    if (!res.valid) {
      setError(res.error ?? "Invalid license key.");
      return;
    }
    const next: LicenseInfo = {
      tier: res.tier,
      key: res.normalizedKey,
      activatedAt: new Date().toISOString(),
    };
    onLicenseChanged(next);
    setSuccessMsg(`Unlocked ${res.tier === "pro" ? "Pro ($29)" : "Personal ($19)"} tier on this browser!`);
    setInputKey("");
  }

  function handleReset() {
    clearLicense();
    onLicenseChanged({ tier: "free", key: null, activatedAt: null });
    setSuccessMsg(null);
    setError(null);
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-slate-900" />
            <h2 className="text-base font-bold text-slate-900">License Activation</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="font-semibold text-slate-700">
            Current Tier:{" "}
            <span className="uppercase text-emerald-700">{license.tier}</span>
          </div>
          {license.key && (
            <div className="mt-1 font-mono text-[11px] text-slate-500">Key: {license.key}</div>
          )}
        </div>

        <form onSubmit={handleActivate} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Enter License Key
            </label>
            <input
              type="text"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="WA2PDF-PRO-XXXX-XXXX"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase tracking-wider text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          {successMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {successMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Activate Locally
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
          <span>Verified 100% offline in your browser.</span>
          {license.tier !== "free" && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-red-600"
            >
              <RotateCcw className="h-3 w-3" />
              Reset to Free
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
