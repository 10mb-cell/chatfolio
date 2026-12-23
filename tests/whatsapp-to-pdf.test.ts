import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { parseWhatsAppText, parseWhatsAppZip } from "../src/lib/whatsappParser";
import { filterMessages } from "../src/lib/filters";
import { escapeCsvField, generateCsv } from "../src/lib/csvExport";
import {
  generateLicenseKey,
  hasProFeatures,
  hasUnlimitedExports,
  validateLicenseKey,
} from "../src/lib/license";
import { FREE_TIER_LIMITS } from "../src/config/pricing";
import { loadSampleChat } from "../src/lib/sampleChat";

describe("WhatsApp .txt Parser — iOS & Android multi-region formats", () => {
  it("parses iOS US format with narrow no-break space (\u202f) and LRM (\u200e)", () => {
    const raw = [
      "\uFEFF\u200e[12/31/2025, 9:41:02\u202fPM] Messages and calls are end-to-end encrypted.",
      "[12/31/2025, 9:42:15\u202fPM] Alice: Happy New Year!",
      "Line two of the message.",
      "[01/01/2026, 12:05:00\u202fAM] Bob: Cheers!",
    ].join("\n");

    const res = parseWhatsAppText(raw);
    expect(res.platform).toBe("ios");
    expect(res.detectedDateOrder).toBe("MDY");
    expect(res.messages).toHaveLength(3);
    expect(res.messages[0].isSystem).toBe(true);
    expect(res.messages[1].sender).toBe("Alice");
    expect(res.messages[1].displayDate).toBe("2025-12-31");
    expect(res.messages[1].displayTime).toBe("21:42");
    expect(res.messages[1].text).toBe("Happy New Year!\nLine two of the message.");
    expect(res.messages[2].displayDate).toBe("2026-01-01");
    expect(res.messages[2].displayTime).toBe("00:05");
  });

  it("parses iOS EU/UK DD/MM/YYYY and German DD.MM.YYYY 24-hour formats", () => {
    const eu = "[31/12/2025, 21:41:02] Clara: Ready for tomorrow?\n[01/01/2026, 08:15:00] Dan: Yes!";
    const resEu = parseWhatsAppText(eu);
    expect(resEu.detectedDateOrder).toBe("DMY");
    expect(resEu.messages[0].displayDate).toBe("2025-12-31");
    expect(resEu.messages[1].displayDate).toBe("2026-01-01");

    const de = "[31.12.2025, 21:41:02] Lukas: Hallo!\n[02.01.2026, 09:00:00] Mia: Servus!";
    const resDe = parseWhatsAppText(de);
    expect(resDe.detectedDateOrder).toBe("DMY");
    expect(resDe.messages[0].displayDate).toBe("2025-12-31");
    expect(resDe.messages[1].displayDate).toBe("2026-01-02");
  });

  it("parses iOS & Android ISO YYYY/MM/DD formats", () => {
    const iosIso = "[2025/12/31, 21:41:02] Ken: ISO iOS test";
    const androidIso = "2025/12/31 21:41 - Ken: ISO Android test";

    expect(parseWhatsAppText(iosIso).detectedDateOrder).toBe("YMD");
    expect(parseWhatsAppText(iosIso).messages[0].displayDate).toBe("2025-12-31");

    const resAnd = parseWhatsAppText(androidIso);
    expect(resAnd.platform).toBe("android");
    expect(resAnd.detectedDateOrder).toBe("YMD");
    expect(resAnd.messages[0].displayDate).toBe("2025-12-31");
    expect(resAnd.messages[0].sender).toBe("Ken");
  });

  it("parses Android US (2-digit year) and EU formats with manual date override", () => {
    const androidUs = [
      "12/31/25, 9:41\u202fPM - Alice: Hello from Android",
      "1/2/26, 8:05\u202fAM - Bob: Good morning",
    ].join("\n");
    const resUs = parseWhatsAppText(androidUs);
    expect(resUs.platform).toBe("android");
    expect(resUs.detectedDateOrder).toBe("MDY");
    expect(resUs.messages[0].displayDate).toBe("2025-12-31");
    expect(resUs.messages[1].displayDate).toBe("2026-01-02");

    // Ambiguous date 04/05/2026 overridden to DMY vs MDY
    const ambig = "04/05/2026, 10:00 - Alice: Check date";
    expect(parseWhatsAppText(ambig, { dateOrderPreference: "DMY" }).messages[0].displayDate).toBe("2026-05-04");
    expect(parseWhatsAppText(ambig, { dateOrderPreference: "MDY" }).messages[0].displayDate).toBe("2026-04-05");
  });
});

describe("WhatsApp .zip Archive Parser with Inline Photo Matching", () => {
  it("extracts _chat.txt and embeds iOS & Android referenced photos as data URLs", async () => {
    const zip = new JSZip();
    const tinyPngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

    const chatTxt = [
      "[03/14/2026, 10:14:38 AM] Maya: \u200e<attached: 00000001-PHOTO-2026-03-14.png>",
      "03/15/2026, 11:20 AM - David: IMG-20260315-WA0001.png (file attached)",
    ].join("\n");

    zip.file("_chat.txt", chatTxt);
    zip.file("00000001-PHOTO-2026-03-14.png", tinyPngBase64, { base64: true });
    zip.file("IMG-20260315-WA0001.png", tinyPngBase64, { base64: true });

    const buf = await zip.generateAsync({ type: "uint8array" });
    const parsed = await parseWhatsAppZip(buf, { sourceName: "export.zip" });

    expect(parsed.messages).toHaveLength(2);
    expect(parsed.attachedMediaCount).toBe(2);
    expect(parsed.messages[0].attachment?.filename).toBe("00000001-PHOTO-2026-03-14.png");
    expect(parsed.messages[0].attachment?.isImage).toBe(true);
    expect(parsed.messages[0].attachment?.dataUrl?.startsWith("data:image/png;base64,")).toBe(true);

    expect(parsed.messages[1].attachment?.filename).toBe("IMG-20260315-WA0001.png");
    expect(parsed.messages[1].attachment?.dataUrl?.startsWith("data:image/png;base64,")).toBe(true);
  });
});

describe("Filtering & Sample Chat", () => {
  it("loads built-in sample chat with 2 inline photos and filters by date, sender, and keyword", () => {
    const sample = loadSampleChat();
    expect(sample.messages.length).toBeGreaterThanOrEqual(8);
    expect(sample.attachedMediaCount).toBe(2);
    expect(sample.senders).toEqual(["Maya Chen", "David Miller"]);

    const onlyMayaMarch14 = filterMessages(sample.messages, {
      startDate: "2026-03-14",
      endDate: "2026-03-14",
      selectedSenders: ["Maya Chen"],
      includeSystem: false,
      searchQuery: "kitchen",
    });
    expect(onlyMayaMarch14).toHaveLength(1);
    expect(onlyMayaMarch14[0].attachment?.filename).toBe("00000001-PHOTO-2026-03-14.jpg");
  });
});

describe("CSV Export (RFC-4180 + UTF-8 BOM)", () => {
  it("escapes quotes, commas, and newlines properly and includes UTF-8 BOM", () => {
    expect(escapeCsvField('Hello, "world"')).toBe('"Hello, ""world"""');
    expect(escapeCsvField("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');

    const sample = loadSampleChat();
    const csv = generateCsv(sample.messages.slice(0, 4));
    expect(csv.startsWith("\uFEFFIndex,Date,Time,ISO_Timestamp,Sender,Message,Attachment,Is_System")).toBe(true);
    expect(csv).toContain("Maya Chen");
    expect(csv).toContain("true"); // system message row
  });
});

describe("Free Tier Limits & Offline License Validation", () => {
  it("enforces 50-message free-tier cap and validates Personal/Pro deterministic keys", () => {
    expect(FREE_TIER_LIMITS.maxMessages).toBe(50);

    const perKey = generateLicenseKey("personal", "DEMO");
    const proKey = generateLicenseKey("pro", "DEMO");

    const perRes = validateLicenseKey(perKey);
    expect(perRes.valid).toBe(true);
    expect(perRes.tier).toBe("personal");
    expect(hasUnlimitedExports(perRes.tier)).toBe(true);
    expect(hasProFeatures(perRes.tier)).toBe(false);

    const proRes = validateLicenseKey(proKey.toLowerCase());
    expect(proRes.valid).toBe(true);
    expect(proRes.tier).toBe("pro");
    expect(hasUnlimitedExports(proRes.tier)).toBe(true);
    expect(hasProFeatures(proRes.tier)).toBe(true);

    // Tampered checksum fails
    const tampered = proKey.slice(0, -1) + (proKey.endsWith("A") ? "B" : "A");
    expect(validateLicenseKey(tampered).valid).toBe(false);
    expect(validateLicenseKey("INVALID-KEY").valid).toBe(false);
  });
});
