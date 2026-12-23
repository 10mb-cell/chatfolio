import type { ChatMessage } from "./whatsappParser";

export function escapeCsvField(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function generateCsv(messages: ChatMessage[]): string {
  const header = [
    "Index",
    "Date",
    "Time",
    "ISO_Timestamp",
    "Sender",
    "Message",
    "Attachment",
    "Is_System",
  ].join(",");

  const rows = messages.map((msg, idx) =>
    [
      String(idx + 1),
      escapeCsvField(msg.displayDate),
      escapeCsvField(msg.displayTime),
      escapeCsvField(msg.isoTimestamp),
      escapeCsvField(msg.sender),
      escapeCsvField(msg.text),
      escapeCsvField(msg.attachment?.filename ?? ""),
      msg.isSystem ? "true" : "false",
    ].join(","),
  );

  // UTF-8 BOM so Excel opens international characters & emojis cleanly
  return "\uFEFF" + [header, ...rows].join("\r\n") + "\r\n";
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
