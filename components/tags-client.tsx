"use client";

import Link from "next/link";
import { Tags } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { lifeTags } from "@/lib/mock-data";
import { getAllItemTags } from "@/lib/memory-utils";
import { useMemoryStore } from "@/lib/use-memory-store";

export function TagsClient() {
  const { items } = useMemoryStore();
  const tagCounts = new Map<string, number>();

  for (const item of items) {
    for (const tag of getAllItemTags(item)) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const allTags = Array.from(new Set([...lifeTags, ...tagCounts.keys()]));

  return (
    <>
      <PageHeader
        copy="תגיות חיים אישיות לצד תגיות ידניות שמתווספות לפריטים."
        kicker="Tags"
        title="תגיות"
      />

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">מפת תגיות</h3>
          <Tags size={18} aria-hidden="true" />
        </div>
        <div className="panel-body tag-row">
          {allTags.map((tag, index) => (
            <Link
              className="tag-pill"
              data-tone={index % 4 === 0 ? "cyan" : index % 5 === 0 ? "jade" : undefined}
              href={`/search?tag=${encodeURIComponent(tag)}`}
              key={tag}
            >
              {tag}
              <span>{tagCounts.get(tag) ?? 0}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
