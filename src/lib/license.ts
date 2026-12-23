import type { PlanTier } from "../config/pricing";

const STORAGE_KEY = "chatfolio_license_v1";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32-char Crockford-like alphabet (no 0/O/1/I)
const CHECKSUM_SALT = "CHATFOLIO-WA2PDF-2026-V1";

export interface LicenseInfo {
  tier: PlanTier;
  key: string | null;
  activatedAt: string | null;
}

export interface LicenseValidationResult {
  valid: boolean;
  tier: PlanTier;
  normalizedKey: string;
  error?: string;
}

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function computeKeyChecksum(tierCode: "PER" | "PRO", payload: string): string {
  const hash = fnv1a32(`${CHECKSUM_SALT}:${tierCode}:${payload}`);
  let out = "";
  let value = hash;
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[value & 31];
    value >>>= 5;
  }
  return out;
}

export function generateLicenseKey(tier: "personal" | "pro", payload: string): string {
  const tierCode = tier === "pro" ? "PRO" : "PER";
  const cleanPayload = payload
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/0/g, "2")
    .replace(/O/g, "3")
    .replace(/1/g, "4")
    .replace(/I/g, "5")
    .slice(0, 4)
    .padEnd(4, "A");
  const checksum = computeKeyChecksum(tierCode, cleanPayload);
  return `WA2PDF-${tierCode}-${cleanPayload}-${checksum}`;
}

export function validateLicenseKey(rawKey: string): LicenseValidationResult {
  const normalized = rawKey.trim().toUpperCase().replace(/\s+/g, "");
  const match = /^WA2PDF-(PER|PRO)-([A-Z2-9]{4})-([A-Z2-9]{4})$/.exec(normalized);
  if (!match) {
    return {
      valid: false,
      tier: "free",
      normalizedKey: normalized,
      error: "Invalid key format. Expected WA2PDF-PER-XXXX-XXXX or WA2PDF-PRO-XXXX-XXXX.",
    };
  }

  const tierCode = match[1] as "PER" | "PRO";
  const payload = match[2];
  const providedChecksum = match[3];
  const expectedChecksum = computeKeyChecksum(tierCode, payload);

  if (providedChecksum !== expectedChecksum) {
    return {
      valid: false,
      tier: "free",
      normalizedKey: normalized,
      error: "License key checksum did not match. Please double-check your key.",
    };
  }

  return {
    valid: true,
    tier: tierCode === "PRO" ? "pro" : "personal",
    normalizedKey: normalized,
  };
}

export function getStoredLicense(): LicenseInfo {
  if (typeof window === "undefined" || !window.localStorage) {
    return { tier: "free", key: null, activatedAt: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tier: "free", key: null, activatedAt: null };
    const parsed = JSON.parse(raw) as { key?: string; activatedAt?: string };
    if (!parsed.key) return { tier: "free", key: null, activatedAt: null };
    const check = validateLicenseKey(parsed.key);
    if (!check.valid) return { tier: "free", key: null, activatedAt: null };
    return {
      tier: check.tier,
      key: check.normalizedKey,
      activatedAt: parsed.activatedAt ?? null,
    };
  } catch {
    return { tier: "free", key: null, activatedAt: null };
  }
}

export function saveLicenseKey(rawKey: string): LicenseValidationResult {
  const result = validateLicenseKey(rawKey);
  if (result.valid && typeof window !== "undefined" && window.localStorage) {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        key: result.normalizedKey,
        activatedAt: new Date().toISOString(),
      }),
    );
  }
  return result;
}

export function clearLicense(): void {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasProFeatures(tier: PlanTier): boolean {
  return tier === "pro";
}

export function hasUnlimitedExports(tier: PlanTier): boolean {
  return tier === "personal" || tier === "pro";
}
