"use client";

import Link from "next/link";
import { MasonryGrid } from "@/components/masonry-grid";
import { PageHeader } from "@/components/page-header";
import { useMemoryStore } from "@/lib/use-memory-store";

export function BoardDetail({ id }: { id: string }) {
  const { boards, items } = useMemoryStore();
  const board = boards.find((candidate) => candidate.id === id);
  const boardItems = items.filter((item) => item.board_ids.includes(id));

  if (!board) {
    return (
      <>
        <PageHeader kicker="Board" title="הלוח לא נמצא" />
        <div className="empty-state">
          <Link className="button button-primary" href="/boards">
            כל הלוחות
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        actions={
          <Link className="button button-primary" href="/add">
            הוספה
          </Link>
        }
        copy={board.description}
        kicker="Collection"
        title={board.name}
      />
      <MasonryGrid emptyText="אין עדיין פריטים בלוח הזה." items={boardItems} />
    </>
  );
}
