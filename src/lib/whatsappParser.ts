import JSZip from "jszip";

export type DateOrder = "MDY" | "DMY" | "YMD";
export type DateOrderPreference = "auto" | DateOrder;
export type PlatformFormat = "ios" | "android" | "mixed" | "unknown";

export interface ParsedAttachment {
  filename: string;
  mimeType: string;
  dataUrl: string | null;
  isImage: boolean;
}

export interface ChatMessage {
  id: number;
  rawDate: string;
  rawTime: string;
  isoTimestamp: string;
  dateKey: string; // YYYY-MM-DD
  displayDate: string;
  displayTime: string;
  sender: string;
  text: string;
  isSystem: boolean;
  attachment: ParsedAttachment | null;
}

export interface ParseResult {
  sourceName: string;
  platform: PlatformFormat;
  detectedDateOrder: DateOrder;
  isDateOrderAmbiguous: boolean;
  messages: ChatMessage[];
  senders: string[];
  minDate: string | null;
  maxDate: string | null;
  attachedMediaCount: number;
  rawText: string;
  mediaMap: Record<string, { dataUrl: string; mimeType: string; isImage: boolean }>;
}

interface RawParsedHeader {
  platform: "ios" | "android";
  part1: number;
  part2: number;
  part3: number;
  part1Len: number;
  separator: string;
  rawDate: string;
  rawTime: string;
  hour: number;
  minute: number;
  second: number;
  hasAmPm: boolean;
  rest: string;
}

const INVISIBLE_PREFIX_RE = /^[\uFEFF\u200E\u200F\u202A-\u202E\u2066-\u2069]+/;
const INVISIBLE_ANY_RE = /[\uFEFF\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

// iOS: [12/31/2025, 9:41:02 PM] Alice: Hello  OR  [31.12.2025, 21:41:02] Alice: Hello
const IOS_HEADER_RE =
  /^\[(\d{1,4})([./-])(\d{1,2})\2(\d{1,4}),?[\s\u00A0\u202F]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[\s\u00A0\u202F]*([AaPp]\.?[Mm]\.?))?\]\s*(.*)$/;

// Android: 12/31/25, 9:41 PM - Alice: Hello  OR  2025/12/31 21:41 - Alice: Hello
const ANDROID_HEADER_RE =
  /^(\d{1,4})([./-])(\d{1,2})\2(\d{1,4}),?[\s\u00A0\u202F]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[\s\u00A0\u202F]*([AaPp]\.?[Mm]\.?))?\s*[-–]\s*(.*)$/;

// Known WhatsApp system message markers even when a colon appears in text
const SYSTEM_PATTERNS = [
  /messages and calls are end-to-end encrypted/i,
  /created group "/i,
  /changed the subject from/i,
  /changed this group's icon/i,
  /added .+$/i,
  /removed .+$/i,
  /left$/i,
  /security code with .+ changed/i,
  /disappearing messages/i,
];

const IOS_ATTACH_RE = /<attached:\s*([^>]+)>/i;
const ANDROID_ATTACH_RE =
  /([^\s/\\:*?"<>|]+\.(?:jpg|jpeg|png|webp|gif|bmp|pdf|mp4|opus|m4a|docx?|xlsx?|vcf))\s*\((?:file attached|archivo adjunto|Datei angehängt|fichier joint|file allegato|arquivo anexado)\)/i;

function guessMimeType(filename: string): { mimeType: string; isImage: boolean } {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return { mimeType: "image/jpeg", isImage: true };
  if (lower.endsWith(".png")) return { mimeType: "image/png", isImage: true };
  if (lower.endsWith(".webp")) return { mimeType: "image/webp", isImage: true };
  if (lower.endsWith(".gif")) return { mimeType: "image/gif", isImage: true };
  if (lower.endsWith(".bmp")) return { mimeType: "image/bmp", isImage: true };
  if (lower.endsWith(".svg")) return { mimeType: "image/svg+xml", isImage: true };
  if (lower.endsWith(".pdf")) return { mimeType: "application/pdf", isImage: false };
  return { mimeType: "application/octet-stream", isImage: false };
}

function parseHeaderLine(rawLine: string): RawParsedHeader | null {
  const cleaned = rawLine.replace(INVISIBLE_PREFIX_RE, "");
  let match = IOS_HEADER_RE.exec(cleaned);
  let platform: "ios" | "android" = "ios";

  if (!match) {
    match = ANDROID_HEADER_RE.exec(cleaned);
    platform = "android";
  }
  if (!match) return null;

  const p1Str = match[1];
  const sep = match[2];
  const p2Str = match[3];
  const p3Str = match[4];
  const hourRaw = Number(match[5]);
  const minute = Number(match[6]);
  const second = match[7] ? Number(match[7]) : 0;
  const ampmRaw = match[8]?.replace(/\./g, "").toUpperCase() ?? "";
  const rest = match[9] ?? "";

  let hour = hourRaw;
  const hasAmPm = ampmRaw === "AM" || ampmRaw === "PM";
  if (hasAmPm) {
    if (ampmRaw === "PM" && hour < 12) hour += 12;
    if (ampmRaw === "AM" && hour === 12) hour = 0;
  }

  if (hour > 23 || minute > 59 || second > 59) return null;

  const rawDate = `${p1Str}${sep}${p2Str}${sep}${p3Str}`;
  const rawTime = `${match[5]}:${match[6]}${match[7] ? ":" + match[7] : ""}${ampmRaw ? " " + ampmRaw : ""}`;

  return {
    platform,
    part1: Number(p1Str),
    part2: Number(p2Str),
    part3: Number(p3Str),
    part1Len: p1Str.length,
    separator: sep,
    rawDate,
    rawTime,
    hour,
    minute,
    second,
    hasAmPm,
    rest,
  };
}

function expandYear(yearNum: number): number {
  if (yearNum >= 100) return yearNum;
  return yearNum >= 70 ? 1900 + yearNum : 2000 + yearNum;
}

function resolveDateParts(h: RawParsedHeader, order: DateOrder): { year: number; month: number; day: number } {
  if (order === "YMD") {
    return { year: expandYear(h.part1), month: h.part2, day: h.part3 };
  }
  if (order === "DMY") {
    return { year: expandYear(h.part3), month: h.part2, day: h.part1 };
  }
  return { year: expandYear(h.part3), month: h.part1, day: h.part2 };
}

function toTimestampMs(h: RawParsedHeader, order: DateOrder): number {
  const { year, month, day } = resolveDateParts(h, order);
  return Date.UTC(year, month - 1, day, h.hour, h.minute, h.second);
}

function countBackwardJumps(headers: RawParsedHeader[], order: DateOrder): number {
  let jumps = 0;
  let prev = -Infinity;
  for (const h of headers) {
    const { month, day } = resolveDateParts(h, order);
    if (month < 1 || month > 12 || day < 1 || day > 31) return Number.MAX_SAFE_INTEGER;
    const ts = toTimestampMs(h, order);
    if (ts < prev) jumps++;
    prev = ts;
  }
  return jumps;
}

export function detectDateOrder(headers: RawParsedHeader[]): { order: DateOrder; ambiguous: boolean } {
  if (headers.length === 0) return { order: "MDY", ambiguous: false };

  if (headers.some((h) => h.part1Len === 4 || h.part1 > 31)) {
    return { order: "YMD", ambiguous: false };
  }

  let hasP1Over12 = false;
  let hasP2Over12 = false;
  for (const h of headers) {
    if (h.part1 > 12) hasP1Over12 = true;
    if (h.part2 > 12) hasP2Over12 = true;
  }

  if (hasP1Over12 && !hasP2Over12) return { order: "DMY", ambiguous: false };
  if (hasP2Over12 && !hasP1Over12) return { order: "MDY", ambiguous: false };

  // Both <= 12: disambiguate using chronological monotonicity
  const mdyJumps = countBackwardJumps(headers, "MDY");
  const dmyJumps = countBackwardJumps(headers, "DMY");
  if (mdyJumps < dmyJumps) return { order: "MDY", ambiguous: true };
  if (dmyJumps < mdyJumps) return { order: "DMY", ambiguous: true };

  // Still tied: heuristic by dot separator or 24h vs 12h AM/PM
  const usesDot = headers.some((h) => h.separator === ".");
  const usesAmPm = headers.some((h) => h.hasAmPm);
  if (usesDot || !usesAmPm) return { order: "DMY", ambiguous: true };
  return { order: "MDY", ambiguous: true };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function extractSenderAndText(rest: string): { sender: string; text: string; isSystem: boolean } {
  const cleanRest = rest.replace(INVISIBLE_PREFIX_RE, "");
  const colonIdx = cleanRest.indexOf(": ");
  if (colonIdx <= 0) {
    return { sender: "System", text: cleanRest.trim(), isSystem: true };
  }
  const candidateSender = cleanRest.slice(0, colonIdx).replace(INVISIBLE_ANY_RE, "").trim();
  const candidateText = cleanRest.slice(colonIdx + 2);

  if (!candidateSender || SYSTEM_PATTERNS.some((re) => re.test(cleanRest))) {
    return { sender: "System", text: cleanRest.trim(), isSystem: true };
  }
  return { sender: candidateSender, text: candidateText, isSystem: false };
}

function findAttachmentInText(
  text: string,
  mediaMap: Record<string, { dataUrl: string; mimeType: string; isImage: boolean }>,
): { attachment: ParsedAttachment | null; cleanedText: string } {
  const stripped = text.replace(INVISIBLE_ANY_RE, "");

  const iosMatch = IOS_ATTACH_RE.exec(stripped);
  if (iosMatch) {
    const filename = iosMatch[1].trim();
    const media = lookupMedia(filename, mediaMap);
    const meta = media ?? { ...guessMimeType(filename), dataUrl: null };
    return {
      attachment: {
        filename,
        mimeType: meta.mimeType,
        dataUrl: meta.dataUrl,
        isImage: meta.isImage,
      },
      cleanedText: stripped.replace(IOS_ATTACH_RE, "").trim(),
    };
  }

  const androidMatch = ANDROID_ATTACH_RE.exec(stripped);
  if (androidMatch) {
    const filename = androidMatch[1].trim();
    const media = lookupMedia(filename, mediaMap);
    const meta = media ?? { ...guessMimeType(filename), dataUrl: null };
    return {
      attachment: {
        filename,
        mimeType: meta.mimeType,
        dataUrl: meta.dataUrl,
        isImage: meta.isImage,
      },
      cleanedText: stripped.replace(ANDROID_ATTACH_RE, "").trim(),
    };
  }

  // Fallback: direct filename match against zip media entries
  for (const key of Object.keys(mediaMap)) {
    if (stripped.includes(key)) {
      const media = mediaMap[key];
      return {
        attachment: {
          filename: key,
          mimeType: media.mimeType,
          dataUrl: media.dataUrl,
          isImage: media.isImage,
        },
        cleanedText: stripped.trim(),
      };
    }
  }

  return { attachment: null, cleanedText: stripped };
}

function lookupMedia(
  filename: string,
  mediaMap: Record<string, { dataUrl: string; mimeType: string; isImage: boolean }>,
): { dataUrl: string; mimeType: string; isImage: boolean } | null {
  if (mediaMap[filename]) return mediaMap[filename];
  const base = filename.split(/[\\/]/).pop() ?? filename;
  if (mediaMap[base]) return mediaMap[base];
  const lower = base.toLowerCase();
  for (const [k, v] of Object.entries(mediaMap)) {
    if (k.toLowerCase() === lower) return v;
  }
  return null;
}

export function parseWhatsAppText(
  rawText: string,
  options?: {
    sourceName?: string;
    dateOrderPreference?: DateOrderPreference;
    mediaMap?: Record<string, { dataUrl: string; mimeType: string; isImage: boolean }>;
  },
): ParseResult {
  const sourceName = options?.sourceName ?? "chat.txt";
  const pref = options?.dateOrderPreference ?? "auto";
  const mediaMap = options?.mediaMap ?? {};

  const normalizedText = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalizedText.split("\n");

  const entries: { header: RawParsedHeader; extraLines: string[] }[] = [];
  for (const line of lines) {
    const header = parseHeaderLine(line);
    if (header) {
      entries.push({ header, extraLines: [] });
    } else if (entries.length > 0) {
      entries[entries.length - 1].extraLines.push(line);
    }
  }

  const allHeaders = entries.map((e) => e.header);
  const detected = detectDateOrder(allHeaders);
  const effectiveOrder: DateOrder = pref === "auto" ? detected.order : pref;

  let sawIos = false;
  let sawAndroid = false;
  const senderSet = new Set<string>();
  let attachedMediaCount = 0;

  const messages: ChatMessage[] = entries.map((entry, idx) => {
    const { header, extraLines } = entry;
    if (header.platform === "ios") sawIos = true;
    else sawAndroid = true;

    const { year, month, day } = resolveDateParts(header, effectiveOrder);
    const safeMonth = Math.min(12, Math.max(1, month));
    const safeDay = Math.min(31, Math.max(1, day));
    const dateKey = `${year}-${pad2(safeMonth)}-${pad2(safeDay)}`;
    const displayTime = `${pad2(header.hour)}:${pad2(header.minute)}:${pad2(header.second)}`;
    const isoTimestamp = `${dateKey}T${displayTime}`;

    const fullRest = extraLines.length > 0 ? `${header.rest}\n${extraLines.join("\n")}` : header.rest;
    const { sender, text, isSystem } = extractSenderAndText(fullRest);

    if (!isSystem) senderSet.add(sender);

    const { attachment, cleanedText } = findAttachmentInText(text, mediaMap);
    if (attachment?.dataUrl) attachedMediaCount++;

    return {
      id: idx + 1,
      rawDate: header.rawDate,
      rawTime: header.rawTime,
      isoTimestamp,
      dateKey,
      displayDate: dateKey,
      displayTime: `${pad2(header.hour)}:${pad2(header.minute)}`,
      sender,
      text: cleanedText,
      isSystem,
      attachment,
    };
  });

  const platform: PlatformFormat =
    sawIos && sawAndroid ? "mixed" : sawIos ? "ios" : sawAndroid ? "android" : "unknown";

  const dateKeys = messages.map((m) => m.dateKey).sort();
  return {
    sourceName,
    platform,
    detectedDateOrder: effectiveOrder,
    isDateOrderAmbiguous: pref === "auto" ? detected.ambiguous : false,
    messages,
    senders: Array.from(senderSet),
    minDate: dateKeys[0] ?? null,
    maxDate: dateKeys[dateKeys.length - 1] ?? null,
    attachedMediaCount,
    rawText,
    mediaMap,
  };
}

export async function parseWhatsAppZip(
  zipData: ArrayBuffer | Uint8Array | Blob,
  options?: {
    sourceName?: string;
    dateOrderPreference?: DateOrderPreference;
  },
): Promise<ParseResult> {
  const zip = await JSZip.loadAsync(zipData);
  const txtCandidates: { name: string; file: JSZip.JSZipObject }[] = [];
  const mediaMap: Record<string, { dataUrl: string; mimeType: string; isImage: boolean }> = {};

  const entries = Object.entries(zip.files);
  for (const [fullPath, zipObj] of entries) {
    if (zipObj.dir) continue;
    const baseName = fullPath.split(/[\\/]/).pop() ?? fullPath;
    if (baseName.startsWith(".") || fullPath.includes("__MACOSX")) continue;

    if (baseName.toLowerCase().endsWith(".txt")) {
      txtCandidates.push({ name: baseName, file: zipObj });
    } else {
      const { mimeType, isImage } = guessMimeType(baseName);
      if (isImage) {
        const base64 = await zipObj.async("base64");
        mediaMap[baseName] = {
          dataUrl: `data:${mimeType};base64,${base64}`,
          mimeType,
          isImage: true,
        };
      }
    }
  }

  if (txtCandidates.length === 0) {
    throw new Error("No WhatsApp .txt chat file was found inside this .zip archive.");
  }

  // Prefer _chat.txt or WhatsApp Chat*.txt
  txtCandidates.sort((a, b) => {
    const score = (n: string) => {
      const low = n.toLowerCase();
      if (low === "_chat.txt") return 0;
      if (low.includes("whatsapp chat")) return 1;
      return 2;
    };
    return score(a.name) - score(b.name);
  });

  const chatText = await txtCandidates[0].file.async("string");
  return parseWhatsAppText(chatText, {
    sourceName: options?.sourceName ?? txtCandidates[0].name,
    dateOrderPreference: options?.dateOrderPreference ?? "auto",
    mediaMap,
  });
}
