# ChatFolio — WhatsApp Chat Export to Print-Ready PDF & CSV

A 100% browser-local web app that formats user-exported WhatsApp `.txt` and `.zip` chat archives into clean, printable PDFs and UTF-8 CSV spreadsheets — with **0 bytes uploaded** to any server.

> **Compliance Notice:** ChatFolio is an independent software utility operated by Silas Lai. It is not affiliated with, endorsed by, or sponsored by WhatsApp LLC or Meta Platforms, Inc. It only formats chat files that you personally export and does not provide legal advice or forensic certification.

---

## Key Features

- **100% Client-Side Local Processing**: Zero backend upload endpoints, zero external API calls, zero chat telemetry. Works offline after initial page load.
- **Multi-Region iOS & Android Parser** (`src/lib/whatsappParser.ts`):
  - Supports iOS `[date, time] Sender: msg` and Android `date, time - Sender: msg` formats.
  - Handles US (`MM/DD/YY`), EU/UK (`DD/MM/YYYY`, `DD.MM.YYYY`), and ISO (`YYYY/MM/DD`) dates with smart auto-detection + manual override.
  - Properly normalizes narrow no-break spaces (`\u202f`), left-to-right marks (`\u200e`), multi-line messages, and system notices.
  - Extracts `.zip` archives via `JSZip` and embeds referenced photos inline in place.
- **One-Click Sample Chat** (`src/lib/sampleChat.ts`): Built-in realistic demo conversation with two locally generated inline photos for instant demos.
- **Filtering & Exhibit Formatting** (`src/components/Workspace.tsx`):
  - Filter by date range, sender checkboxes, keyword search, and system messages.
  - Two print layouts: **Formal Table** (Exhibit style) and **Chat Bubbles**.
  - Custom Exhibit header (e.g., `Exhibit A`), Document Title, Case/Reference ID, notes, summary metadata block, and running print headers + page numbers via `@media print`.
- **Exports**:
  - **Printable PDF**: Browser-native `window.print()` with tailored `@media print` CSS (`@page` margins, running `thead` exhibit headers, `Page X of Y` footer, `break-inside: avoid`).
  - **CSV**: RFC-4180 escaped UTF-8 with BOM (`\uFEFF`) for Excel compatibility.
- **Monetization & Offline Licensing** (`src/config/pricing.ts`, `src/lib/license.ts`):
  - **Free Preview**: Up to 50 filtered messages per export + subtle PDF watermark.
  - **Personal ($19 one-time)**: Unlimited messages, watermark-free PDF & CSV, inline photos.
  - **Pro ($29 one-time)**: Everything in Personal + Formal Exhibit Header & Case Reference fields.
- **Landing Page + Legal Pages**: Approved launch copy plus standalone `/terms`, `/privacy`, and `/refund` routes.

---

## Local Development & Verification

```bash
npm install
npm run dev       # Local dev server at http://127.0.0.1:5173
npm test          # Run Vitest unit tests
npm run build     # TypeScript check + production build into dist/
npm run preview   # Preview production build at http://127.0.0.1:4173
```

---

## Demo / Test License Keys

Keys are validated 100% offline using a deterministic FNV-1a checksum (`src/lib/license.ts`) and stored in `localStorage`.

- **Personal ($19) Demo Key**: `WA2PDF-PER-DEM3-E2EP`
- **Pro ($29) Demo Key**: `WA2PDF-PRO-DEM3-J63E`

Generate additional test keys locally:
```bash
node scripts/generate-license-key.mjs personal TEST
node scripts/generate-license-key.mjs pro CASE
```

You can reset back to Free Preview anytime inside the **Activate License** modal via **Reset to Free**.

---

## Brand & Support

- Brand: ChatFolio
- Operator: Silas Lai
- Support: `support@silaslai.loc.cc`
- Website: `https://chatfolio.silaslai.loc.cc`
- Policy effective date: December 23, 2026

## Pre-Launch Configuration Checklist

Before taking paid checkout live:
1. **Creem merchant account**: Silas must apply for and receive Creem approval. Checkout is not live until that happens.
2. **Creem Checkout URLs**: Replace the `TODO_` placeholder URLs in `src/config/pricing.ts` with live Creem checkout links for Personal ($19) and Pro ($29).
3. **Custom domain**: The production site URL is `https://chatfolio.silaslai.loc.cc`. Point that hostname at the published app when DNS is ready.
