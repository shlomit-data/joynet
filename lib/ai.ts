import { lifeTags } from "@/lib/mock-data";
import type { ItemType } from "@/lib/types";

type TagInput = {
  title?: string;
  description?: string;
  extractedText?: string;
  notes?: string;
  sourceUrl?: string;
  type?: ItemType;
};

export async function extractTextFromImage(_file: File): Promise<string> {
  // Phase 1 placeholder. Later: connect OCR or AI vision here.
  return "";
}

export async function transcribeAudio(_audio: Blob): Promise<string> {
  // Phase 1 placeholder. Later: connect speech-to-text here.
  return "";
}

export function suggestTagsForItem(input: TagInput): string[] {
  const haystack = [
    input.title,
    input.description,
    input.extractedText,
    input.notes,
    input.sourceUrl,
    input.type
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matches = new Set<string>();
  const rules: Array<[string, string[]]> = [
    ["בית", ["home", "house", "kitchen", "living", "מטבח", "סלון", "בית"]],
    ["חופשה", ["vacation", "hotel", "flight", "travel", "טיול", "חופשה", "מלון"]],
    ["עבודה", ["work", "client", "brief", "presentation", "עבודה", "לקוח", "לקוחות"]],
    ["לקוחות", ["client", "customer", "לקוח", "לקוחות"]],
    ["עיצוב", ["design", "visual", "brand", "style", "עיצוב", "צבע", "טיפוגרפיה"]],
    ["אופנה", ["fashion", "dress", "style", "אופנה", "בגד", "שמלה"]],
    ["אמנות", ["art", "gallery", "artist", "אמנות", "אמן"]],
    ["AI", ["ai", "gpt", "prompt", "model", "vision", "embedding"]],
    ["קניות", ["shop", "buy", "cart", "store", "קניות", "לקנות"]],
    ["ילדים", ["kids", "children", "school", "גן", "ילדים", "ילדות"]],
    ["בריאות", ["health", "doctor", "wellness", "בריאות", "רופא"]],
    ["מתנה", ["gift", "birthday", "מתנה", "יום הולדת"]],
    ["לקרוא בהקדם", ["read", "article", "newsletter", "לקרוא", "מאמר"]],
    ["חשוב", ["urgent", "important", "deadline", "דחוף", "חשוב"]]
  ];

  for (const [tag, keywords] of rules) {
    if (keywords.some((keyword) => haystack.includes(keyword))) {
      matches.add(tag);
    }
  }

  if (input.type === "audio") {
    matches.add("אישי");
  }

  if (input.type === "screenshot" || input.type === "image") {
    matches.add("השראה");
  }

  if (matches.size === 0) {
    matches.add("השראה");
    matches.add("רעיון לעתיד");
  }

  return [...matches].filter((tag) => lifeTags.includes(tag)).slice(0, 6);
}

export function createAISummaryPlaceholder(input: TagInput) {
  const title = input.title?.trim();
  if (title) {
    return `סיכום AI יתווסף בהמשך עבור: ${title}`;
  }

  return "סיכום AI יתווסף כאן בשלב הבא.";
}
