import { useMemo, useRef, useState } from "react";
import {
  Upload,
  Sparkles,
  Printer,
  FileSpreadsheet,
  Filter,
  FileCheck2,
  Image as ImageIcon,
  AlertTriangle,
  Lock,
  Search,
  Calendar,
  Users,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  parseWhatsAppText,
  parseWhatsAppZip,
  type DateOrderPreference,
  type ParseResult,
} from "../lib/whatsappParser";
import { filterMessages } from "../lib/filters";
import { downloadCsvFile, generateCsv } from "../lib/csvExport";
import { FREE_TIER_LIMITS, type PlanTier } from "../config/pricing";
import { hasProFeatures, hasUnlimitedExports } from "../lib/license";
import { BRAND } from "../config/brand";

interface WorkspaceProps {
  tier: PlanTier;
  parseResult: ParseResult | null;
  onParsed: (result: ParseResult) => void;
  onLoadSample: () => void;
  onOpenLicenseModal: () => void;
}

type LayoutMode = "exhibit" | "bubbles";

export function Workspace({
  tier,
  parseResult,
  onParsed,
  onLoadSample,
  onOpenLicenseModal,
}: WorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Parser options
  const [dateOrderPref, setDateOrderPref] = useState<DateOrderPreference>("auto");

  // Filter state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedSenders, setSelectedSenders] = useState<string[] | null>(null);
  const [includeSystem, setIncludeSystem] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Exhibit & formatting options
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("exhibit");
  const [exhibitLabel, setExhibitLabel] = useState("Exhibit A");
  const [docTitle, setDocTitle] = useState("WhatsApp Chat Transcript");
  const [caseRef, setCaseRef] = useState("");
  const [docNotes, setDocNotes] = useState("");
  const [showInlinePhotos, setShowInlinePhotos] = useState(true);
  const [showMetadataBlock, setShowMetadataBlock] = useState(true);

  const isUnlimited = hasUnlimitedExports(tier);
  const isPro = hasProFeatures(tier);

  const activeSenders = useMemo(() => {
    if (!parseResult) return [];
    if (selectedSenders === null) return parseResult.senders;
    return selectedSenders.filter((s) => parseResult.senders.includes(s));
  }, [parseResult, selectedSenders]);

  const filteredMessages = useMemo(() => {
    if (!parseResult) return [];
    return filterMessages(parseResult.messages, {
      startDate,
      endDate,
      selectedSenders: activeSenders,
      includeSystem,
      searchQuery,
    });
  }, [parseResult, startDate, endDate, activeSenders, includeSystem, searchQuery]);

  const isFreeTruncated = !isUnlimited && filteredMessages.length > FREE_TIER_LIMITS.maxMessages;
  const exportableMessages = useMemo(
    () => (isUnlimited ? filteredMessages : filteredMessages.slice(0, FREE_TIER_LIMITS.maxMessages)),
    [filteredMessages, isUnlimited],
  );

  async function handleFile(file: File) {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const lower = file.name.toLowerCase();
      let result: ParseResult;
      if (lower.endsWith(".zip")) {
        const buf = await file.arrayBuffer();
        result = await parseWhatsAppZip(buf, {
          sourceName: file.name,
          dateOrderPreference: dateOrderPref,
        });
      } else if (lower.endsWith(".txt")) {
        const text = await file.text();
        result = parseWhatsAppText(text, {
          sourceName: file.name,
          dateOrderPreference: dateOrderPref,
        });
      } else {
        throw new Error("Please select a WhatsApp .txt or .zip export file.");
      }

      if (result.messages.length === 0) {
        throw new Error(
          "No WhatsApp messages were detected in this file. Make sure it is an unmodified WhatsApp 'Export Chat' .txt or .zip file.",
        );
      }

      setStartDate(result.minDate ?? "");
      setEndDate(result.maxDate ?? "");
      setSelectedSenders(null);
      setSearchQuery("");
      onParsed(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to parse file.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleDateOrderChange(nextPref: DateOrderPreference) {
    setDateOrderPref(nextPref);
    if (!parseResult) return;
    const reparsed = parseWhatsAppText(parseResult.rawText, {
      sourceName: parseResult.sourceName,
      dateOrderPreference: nextPref,
      mediaMap: parseResult.mediaMap,
    });
    setStartDate(reparsed.minDate ?? "");
    setEndDate(reparsed.maxDate ?? "");
    onParsed(reparsed);
  }

  function toggleSender(sender: string) {
    if (!parseResult) return;
    const current = new Set(activeSenders);
    if (current.has(sender)) current.delete(sender);
    else current.add(sender);
    setSelectedSenders(Array.from(current));
  }

  function handleExportCsv() {
    if (exportableMessages.length === 0) return;
    const csv = generateCsv(exportableMessages);
    const safeBase = (exhibitLabel || docTitle || "whatsapp-chat")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    downloadCsvFile(csv, `${safeBase || "whatsapp-chat"}.csv`);
  }

  function handlePrintPdf() {
    if (exportableMessages.length === 0) return;
    window.print();
  }

  const effectiveExhibitHeader = isPro && exhibitLabel.trim() ? exhibitLabel.trim() : "";
  const effectiveCaseRef = isPro && caseRef.trim() ? caseRef.trim() : "";

  return (
    <section id="workspace" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Dropzone & Quick Actions */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">1. Load Your Exported WhatsApp File</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Supports iOS &amp; Android <code className="font-semibold">.txt</code> and{" "}
              <code className="font-semibold">.zip</code> (with photos). Processed 100% locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setDateOrderPref("auto");
                setStartDate("");
                setEndDate("");
                setSelectedSenders(null);
                setSearchQuery("");
                onLoadSample();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Sample Chat
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Choose .txt or .zip
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.zip"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void handleFile(f);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/50"
              : "border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <Upload className="h-7 w-7 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {isLoading
              ? "Parsing your chat locally..."
              : parseResult
                ? `Loaded: ${parseResult.sourceName} (${parseResult.messages.length} messages, ${parseResult.attachedMediaCount} inline photos)`
                : "Drag & drop your WhatsApp .txt or .zip export here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Zero bytes uploaded • Your file stays strictly in this browser tab
          </p>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Main Editor + Print Preview */}
      {parseResult && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left Controls Column */}
          <aside className="no-print space-y-5 lg:col-span-4">
            {/* Parse & Date Order Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Filter className="h-4 w-4 text-slate-500" />
                  2. Filter Messages
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {filteredMessages.length} / {parseResult.messages.length}
                </span>
              </div>

              {/* Date Format Override */}
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Date Format ({parseResult.platform.toUpperCase()} detected)
                </label>
                <select
                  value={dateOrderPref}
                  onChange={(e) => handleDateOrderChange(e.target.value as DateOrderPreference)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  <option value="auto">Auto-detect ({parseResult.detectedDateOrder})</option>
                  <option value="MDY">US — MM/DD/YYYY</option>
                  <option value="DMY">EU / UK — DD/MM/YYYY</option>
                  <option value="YMD">ISO — YYYY/MM/DD</option>
                </select>
                {parseResult.isDateOrderAmbiguous && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    Dates could match MM/DD or DD/MM — verify or select manually above.
                  </p>
                )}
              </div>

              {/* Date Range */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3 w-3" /> Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3 w-3" /> End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              {/* Keyword Search */}
              <div className="mt-4">
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Search className="h-3 w-3" /> Keyword Filter
                </label>
                <div className="relative mt-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by keyword or filename..."
                    className="w-full rounded-lg border border-slate-300 py-1.5 pl-2.5 pr-7 text-xs text-slate-800 placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-700"
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Senders */}
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Users className="h-3 w-3" /> Senders ({activeSenders.length}/{parseResult.senders.length})
                  </label>
                  <div className="flex gap-2 text-[11px] font-medium text-emerald-700">
                    <button type="button" onClick={() => setSelectedSenders(parseResult.senders)}>
                      All
                    </button>
                    <button type="button" onClick={() => setSelectedSenders([])} className="text-slate-500">
                      None
                    </button>
                  </div>
                </div>
                <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/70 p-2">
                  {parseResult.senders.map((sender) => (
                    <label key={sender} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={activeSenders.includes(sender)}
                        onChange={() => toggleSender(sender)}
                        className="rounded border-slate-300 text-slate-900"
                      />
                      <span className="truncate">{sender}</span>
                    </label>
                  ))}
                </div>
                <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={includeSystem}
                    onChange={(e) => setIncludeSystem(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Include WhatsApp system notices
                </label>
              </div>
            </div>

            {/* Exhibit & Document Formatting Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-slate-500" />
                3. PDF Layout &amp; Exhibit Header
              </h3>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLayoutMode("exhibit")}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    layoutMode === "exhibit"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Formal Table
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("bubbles")}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    layoutMode === "bubbles"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Chat Bubbles
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Document Title</label>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">Exhibit Header (e.g., Exhibit A)</label>
                    {!isPro && (
                      <button
                        type="button"
                        onClick={onOpenLicenseModal}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 hover:underline"
                      >
                        <Lock className="h-2.5 w-2.5" /> Pro ($29)
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={exhibitLabel}
                    onChange={(e) => setExhibitLabel(e.target.value)}
                    disabled={!isPro}
                    placeholder="Exhibit A"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Case / Reference ID {!isPro && <span className="font-normal text-slate-400">(Pro)</span>}
                  </label>
                  <input
                    type="text"
                    value={caseRef}
                    onChange={(e) => setCaseRef(e.target.value)}
                    disabled={!isPro}
                    placeholder="e.g., Ref #2026-4B-Deposit"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Optional Notes / Subtitle</label>
                  <input
                    type="text"
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    placeholder="e.g., Move-out inspection & deposit record"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={showInlinePhotos}
                    onChange={(e) => setShowInlinePhotos(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <ImageIcon className="h-3.5 w-3.5 text-slate-500" />
                  Embed inline photos from .zip
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={showMetadataBlock}
                    onChange={(e) => setShowMetadataBlock(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <FileCheck2 className="h-3.5 w-3.5 text-slate-500" />
                  Include document summary block
                </label>
              </div>
            </div>
          </aside>

          {/* Right Column: Export Bar + Printable Document Preview */}
          <div className="lg:col-span-8">
            {/* Export Toolbar */}
            <div className="no-print mb-4 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
              <div className="text-xs text-slate-600">
                {isUnlimited ? (
                  <span className="font-semibold text-emerald-700">
                    {tier === "pro" ? "Pro" : "Personal"} active — exporting all {exportableMessages.length} filtered messages with zero watermark.
                  </span>
                ) : (
                  <span>
                    <strong>Free Trial:</strong> showing {exportableMessages.length} of {filteredMessages.length} filtered messages
                    {isFreeTruncated ? ` (capped at ${FREE_TIER_LIMITS.maxMessages})` : ""} with watermark.{" "}
                    <button
                      type="button"
                      onClick={onOpenLicenseModal}
                      className="font-semibold text-emerald-700 underline"
                    >
                      Unlock unlimited
                    </button>
                  </span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={exportableMessages.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  disabled={exportableMessages.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
                >
                  <Printer className="h-4 w-4" />
                  Save / Print PDF
                </button>
              </div>
            </div>

            {/* Print-Ready Document Preview */}
            <div className="print-shell rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <table className="print-table-wrapper w-full">
                <thead>
                  <tr>
                    <th className="pb-4 text-left font-normal">
                      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
                        <div>
                          {effectiveExhibitHeader && (
                            <span className="mb-1 inline-block rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                              {effectiveExhibitHeader}
                            </span>
                          )}
                          <h1 className="text-xl font-bold text-slate-900">{docTitle || "WhatsApp Chat Transcript"}</h1>
                          {docNotes && <p className="mt-0.5 text-xs text-slate-600">{docNotes}</p>}
                        </div>
                        <div className="text-right font-mono text-[11px] text-slate-500">
                          {effectiveCaseRef && <div className="font-semibold text-slate-800">{effectiveCaseRef}</div>}
                          <div>Source: {parseResult.sourceName}</div>
                          <div>Messages: {exportableMessages.length}</div>
                        </div>
                      </div>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td className="pt-2">
                      {showMetadataBlock && (
                        <div className="print-break-avoid mb-5 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-4">
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Date Range</div>
                            <div className="mt-0.5 font-medium text-slate-800">
                              {exportableMessages[0]?.displayDate ?? "—"} to{" "}
                              {exportableMessages[exportableMessages.length - 1]?.displayDate ?? "—"}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Participants</div>
                            <div className="mt-0.5 truncate font-medium text-slate-800" title={activeSenders.join(", ")}>
                              {activeSenders.join(", ") || "None"}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Exported Count</div>
                            <div className="mt-0.5 font-medium text-slate-800">
                              {exportableMessages.length} messages
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Formatting Tool</div>
                            <div className="mt-0.5 font-medium text-slate-800">{BRAND.name} (Local)</div>
                          </div>
                          <div className="col-span-2 border-t border-slate-200 pt-2 text-[10px] text-slate-500 sm:col-span-4">
                            Formatted locally from a user-exported WhatsApp archive. Formatting utility only — not a legal certification or forensic verification.
                          </div>
                        </div>
                      )}

                      {exportableMessages.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
                          No messages match your current filters. Adjust the date range, senders, or search keyword.
                        </div>
                      ) : layoutMode === "exhibit" ? (
                        <div className="divide-y divide-slate-200 border-t border-slate-200">
                          {exportableMessages.map((msg, idx) => (
                            <div
                              key={msg.id}
                              className={`print-break-avoid grid grid-cols-12 gap-3 py-3 text-xs ${
                                msg.isSystem ? "bg-slate-50/80 text-slate-500 italic" : ""
                              }`}
                            >
                              <div className="col-span-3 font-mono text-[11px] text-slate-500 sm:col-span-3">
                                <span className="mr-1.5 font-semibold text-slate-400">#{idx + 1}</span>
                                <div>{msg.displayDate}</div>
                                <div>{msg.displayTime}</div>
                              </div>
                              <div className="col-span-3 font-semibold text-slate-900 sm:col-span-2">
                                {msg.sender}
                              </div>
                              <div className="col-span-6 whitespace-pre-wrap break-words leading-relaxed text-slate-800 sm:col-span-7">
                                {msg.text && <div>{msg.text}</div>}
                                {msg.attachment && (
                                  <div className="mt-2">
                                    {showInlinePhotos && msg.attachment.isImage && msg.attachment.dataUrl ? (
                                      <figure className="inline-block rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                                        <img
                                          src={msg.attachment.dataUrl}
                                          alt={msg.attachment.filename}
                                          className="max-h-60 max-w-full rounded object-contain"
                                        />
                                        <figcaption className="mt-1 font-mono text-[10px] text-slate-500">
                                          Attachment: {msg.attachment.filename}
                                        </figcaption>
                                      </figure>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                                        [Attachment: {msg.attachment.filename}]
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {exportableMessages.map((msg, idx) => {
                            if (msg.isSystem) {
                              return (
                                <div key={msg.id} className="print-break-avoid text-center">
                                  <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[11px] text-slate-500">
                                    {msg.displayDate} {msg.displayTime} — {msg.text}
                                  </span>
                                </div>
                              );
                            }
                            const isPrimarySender = parseResult.senders[0] === msg.sender;
                            return (
                              <div
                                key={msg.id}
                                className={`print-break-avoid flex ${isPrimarySender ? "justify-end" : "justify-start"}`}
                              >
                                <div
                                  className={`max-w-[82%] rounded-2xl border px-3.5 py-2.5 text-xs ${
                                    isPrimarySender
                                      ? "border-emerald-200 bg-emerald-50/70 text-slate-900"
                                      : "border-slate-200 bg-slate-50 text-slate-900"
                                  }`}
                                >
                                  <div className="mb-1 flex items-center justify-between gap-4 text-[10px]">
                                    <span className="font-bold text-slate-800">{msg.sender}</span>
                                    <span className="font-mono text-slate-500">
                                      #{idx + 1} • {msg.displayDate} {msg.displayTime}
                                    </span>
                                  </div>
                                  {msg.text && <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</div>}
                                  {msg.attachment && (
                                    <div className="mt-2">
                                      {showInlinePhotos && msg.attachment.isImage && msg.attachment.dataUrl ? (
                                        <figure className="rounded-lg border border-slate-200 bg-white p-1.5">
                                          <img
                                            src={msg.attachment.dataUrl}
                                            alt={msg.attachment.filename}
                                            className="max-h-60 max-w-full rounded object-contain"
                                          />
                                          <figcaption className="mt-1 font-mono text-[10px] text-slate-500">
                                            {msg.attachment.filename}
                                          </figcaption>
                                        </figure>
                                      ) : (
                                        <span className="inline-block rounded bg-white/80 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                                          [Attachment: {msg.attachment.filename}]
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {isFreeTruncated && (
                        <div className="no-print mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-900">
                          <strong>{filteredMessages.length - FREE_TIER_LIMITS.maxMessages} more messages hidden in Free Trial.</strong>{" "}
                          Unlock Personal ($19) or Pro ($29) for unlimited, watermark-free PDF &amp; CSV exports.{" "}
                          <button
                            type="button"
                            onClick={onOpenLicenseModal}
                            className="ml-1 font-bold underline"
                          >
                            Activate License Key
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Free Tier Watermark (visible on screen preview footer + fixed on print pages) */}
              {!isUnlimited && (
                <div className="print-watermark-fixed mt-6 border-t border-dashed border-slate-200 pt-3 text-center font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                  {FREE_TIER_LIMITS.watermarkText}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
