import type { ChatMessage } from "./whatsappParser";

export interface MessageFilterOptions {
  startDate: string; // YYYY-MM-DD or ""
  endDate: string; // YYYY-MM-DD or ""
  selectedSenders: string[]; // empty means none selected unless allSendersSelected
  includeSystem: boolean;
  searchQuery: string;
}

export function filterMessages(messages: ChatMessage[], options: MessageFilterOptions): ChatMessage[] {
  const senderSet = new Set(options.selectedSenders);
  const query = options.searchQuery.trim().toLowerCase();

  return messages.filter((msg) => {
    if (msg.isSystem && !options.includeSystem) return false;
    if (!msg.isSystem && !senderSet.has(msg.sender)) return false;
    if (options.startDate && msg.dateKey < options.startDate) return false;
    if (options.endDate && msg.dateKey > options.endDate) return false;
    if (query) {
      const haystack = `${msg.sender} ${msg.text} ${msg.attachment?.filename ?? ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}
