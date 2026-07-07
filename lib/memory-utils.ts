import type { MemoryItem, MemorySearchFilters } from "@/lib/types";

export function filterItems(
  items: MemoryItem[],
  filters: MemorySearchFilters
) {
  const query = normalize(filters.query);
  const tag = normalize(filters.tag);
  const category = normalize(filters.category);
  const uploadedAfter = filters.uploadedAfter
    ? new Date(filters.uploadedAfter)
    : null;

  return items.filter((item) => {
    const allTags = getAllItemTags(item);
    const searchable = normalize(
      [
        item.title,
        item.description,
        item.user_notes,
        item.extracted_text,
        item.category,
        item.importance_level,
        item.uploaded_at,
        allTags.join(" ")
      ].join(" ")
    );

    if (query && !searchable.includes(query)) {
      return false;
    }

    if (tag && !allTags.some((itemTag) => normalize(itemTag) === tag)) {
      return false;
    }

    if (category && normalize(item.category) !== category) {
      return false;
    }

    if (
      filters.importance &&
      filters.importance !== "all" &&
      item.importance_level !== filters.importance
    ) {
      return false;
    }

    if (uploadedAfter && new Date(item.uploaded_at) < uploadedAfter) {
      return false;
    }

    return true;
  });
}

export function formatHebrewDate(value: string) {
  return new Intl.DateTimeFormat("he-IL", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function getAllItemTags(item: MemoryItem) {
  return Array.from(new Set([...item.suggested_tags, ...item.manual_tags]));
}

export function getPreviewLabel(type: MemoryItem["type"]) {
  const labels: Record<MemoryItem["type"], string> = {
    screenshot: "צילום מסך",
    image: "תמונה",
    link: "לינק",
    note: "פתק",
    audio: "קול"
  };

  return labels[type];
}

export function importanceLabel(level: MemoryItem["importance_level"]) {
  const labels: Record<MemoryItem["importance_level"], string> = {
    low: "נמוכה",
    normal: "רגילה",
    high: "גבוהה"
  };

  return labels[level];
}

function normalize(value?: string) {
  return (value ?? "").trim().toLowerCase();
}
