import type { MemoryItem } from "@/lib/types";
import { MemoryCard } from "@/components/memory-card";

export function MasonryGrid({
  items,
  emptyText = "אין עדיין פריטים להצגה."
}: {
  items: MemoryItem[];
  emptyText?: string;
}) {
  if (!items.length) {
    return <div className="empty-state">{emptyText}</div>;
  }

  return (
    <div className="masonry">
      {items.map((item) => (
        <MemoryCard item={item} key={item.id} />
      ))}
    </div>
  );
}
