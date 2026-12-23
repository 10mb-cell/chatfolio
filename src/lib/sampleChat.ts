import { parseWhatsAppText, type ParseResult } from "./whatsappParser";

function svgToDataUrl(svg: string): string {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
}

const SAMPLE_INSPECTION_PHOTO = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300">
  <rect width="520" height="300" rx="10" fill="#f1f5f9"/>
  <rect x="20" y="20" width="480" height="260" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="44" y="46" width="210" height="145" rx="6" fill="#e2e8f0"/>
  <path d="M44 165 L110 112 L160 148 L205 122 L254 165 L254 191 L44 191 Z" fill="#94a3b8"/>
  <circle cx="96" cy="86" r="16" fill="#cbd5e1"/>
  <text x="278" y="76" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#0f172a">Kitchen Sink Inspection</text>
  <text x="278" y="102" font-family="system-ui, sans-serif" font-size="12" fill="#475569">Unit 4B — Move-out Check</text>
  <rect x="278" y="122" width="196" height="1" fill="#e2e8f0"/>
  <text x="278" y="146" font-family="monospace" font-size="12" fill="#334155">Status: Clean &amp; Dry</text>
  <text x="278" y="168" font-family="monospace" font-size="12" fill="#334155">Date: 2026-03-14 10:12</text>
  <rect x="44" y="214" width="432" height="40" rx="6" fill="#f8fafc" stroke="#e2e8f0"/>
  <text x="60" y="239" font-family="system-ui, sans-serif" font-size="12" fill="#64748b">Sample embedded attachment (00000001-PHOTO-2026-03-14.jpg)</text>
</svg>
`);

const SAMPLE_RECEIPT_PHOTO = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="280" viewBox="0 0 520 280">
  <rect width="520" height="280" rx="10" fill="#f8fafc"/>
  <rect x="60" y="20" width="400" height="240" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <text x="260" y="56" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#0f172a">DEPOSIT TRANSFER RECEIPT</text>
  <line x1="88" y1="74" x2="432" y2="74" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="92" y="106" font-family="monospace" font-size="13" fill="#475569">Reference:</text>
  <text x="428" y="106" text-anchor="end" font-family="monospace" font-size="13" font-weight="700" fill="#0f172a">DEP-4B-2026-0318</text>
  <text x="92" y="136" font-family="monospace" font-size="13" fill="#475569">Amount:</text>
  <text x="428" y="136" text-anchor="end" font-family="monospace" font-size="13" font-weight="700" fill="#059669">$1,850.00 USD</text>
  <text x="92" y="166" font-family="monospace" font-size="13" fill="#475569">Date:</text>
  <text x="428" y="166" text-anchor="end" font-family="monospace" font-size="13" fill="#0f172a">2026-03-18 14:22</text>
  <rect x="92" y="194" width="336" height="42" rx="6" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="260" y="220" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#047857">Sample Embedded Photo (00000002-RECEIPT-2026-03-18.jpg)</text>
</svg>
`);

const SAMPLE_CHAT_TEXT = `[03/12/2026, 9:15:04 AM] Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
[03/12/2026, 9:18:22 AM] Maya Chen: Hi David, confirming our Unit 4B move-out walkthrough for Saturday March 14 at 10:00 AM.
[03/12/2026, 9:24:11 AM] David Miller: Sounds good Maya! I will bring the spare key set and the checklist form.
[03/12/2026, 9:25:03 AM] Maya Chen: Great. Also confirming we replaced the kitchen faucet aerator and patched the small picture-hook holes as discussed:
1. Living room east wall patched & painted
2. Oven & fridge deep-cleaned
3. Utilities transfer scheduled for March 15
[03/14/2026, 10:14:38 AM] Maya Chen: <attached: 00000001-PHOTO-2026-03-14.jpg>
Here is the kitchen sink & counter photo from our walkthrough just now.
[03/14/2026, 10:19:05 AM] David Miller: Thanks for sending that over. Everything in Unit 4B looks clean and in great shape — no deductions needed.
[03/14/2026, 10:21:44 AM] David Miller: I will initiate the full $1,850.00 security deposit refund by Wednesday March 18 and send the transfer confirmation here.
[03/14/2026, 10:23:10 AM] Maya Chen: Thank you so much, David! Really appreciate the smooth handover.
[03/18/2026, 2:24:19 PM] David Miller: <attached: 00000002-RECEIPT-2026-03-18.jpg>
Just sent the full $1,850.00 deposit refund. Please let me know once it lands in your account.
[03/18/2026, 4:05:51 PM] Maya Chen: Confirmed received! Thanks again and best wishes with the new tenants.
`;

export function loadSampleChat(): ParseResult {
  return parseWhatsAppText(SAMPLE_CHAT_TEXT, {
    sourceName: "Sample_Unit4B_Handover_Export.zip",
    dateOrderPreference: "MDY",
    mediaMap: {
      "00000001-PHOTO-2026-03-14.jpg": {
        dataUrl: SAMPLE_INSPECTION_PHOTO,
        mimeType: "image/svg+xml",
        isImage: true,
      },
      "00000002-RECEIPT-2026-03-18.jpg": {
        dataUrl: SAMPLE_RECEIPT_PHOTO,
        mimeType: "image/svg+xml",
        isImage: true,
      },
    },
  });
}
