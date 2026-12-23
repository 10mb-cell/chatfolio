#!/usr/bin/env node
/**
 * Local dev/testing license key generator for ChatFolio (WhatsApp-to-PDF).
 * Usage:
 *   node scripts/generate-license-key.mjs personal DEMO
 *   node scripts/generate-license-key.mjs pro CASE
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CHECKSUM_SALT = "CHATFOLIO-WA2PDF-2026-V1";

function fnv1a32(input) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function computeChecksum(tierCode, payload) {
  let value = fnv1a32(`${CHECKSUM_SALT}:${tierCode}:${payload}`);
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[value & 31];
    value >>>= 5;
  }
  return out;
}

function generateKey(tier, seed) {
  const tierCode = tier === "pro" ? "PRO" : "PER";
  const cleanPayload = (seed || "DEMO")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/0/g, "2")
    .replace(/O/g, "3")
    .replace(/1/g, "4")
    .replace(/I/g, "5")
    .slice(0, 4)
    .padEnd(4, "A");
  return `WA2PDF-${tierCode}-${cleanPayload}-${computeChecksum(tierCode, cleanPayload)}`;
}

const [, , tierArg, seedArg] = process.argv;
if (!tierArg) {
  console.log("Demo Personal ($19) Key:", generateKey("personal", "DEMO"));
  console.log("Demo Pro ($29) Key:     ", generateKey("pro", "DEMO"));
  console.log("\nUsage: node scripts/generate-license-key.mjs <personal|pro> [4-char-seed]");
} else {
  const tier = tierArg.toLowerCase() === "pro" ? "pro" : "personal";
  console.log(generateKey(tier, seedArg || "TEST"));
}
