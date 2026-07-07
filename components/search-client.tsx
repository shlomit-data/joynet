"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { MasonryGrid } from "@/components/masonry-grid";
import { PageHeader } from "@/components/page-header";
import { lifeTags } from "@/lib/mock-data";
import type { ImportanceLevel } from "@/lib/types";
import { useMemoryStore } from "@/lib/use-memory-store";

export function SearchClient() {
  const params = useSearchParams();
  const { items, searchItems } = useMemoryStore();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [tag, setTag] = useState(params.get("tag") ?? "");
  const [category, setCategory] = useState("");
  const [importance, setImportance] = useState<ImportanceLevel | "all">("all");
  const [uploadedAfter, setUploadedAfter] = useState("");

  const categories = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => item.category).filter(Boolean) as string[])
      ),
    [items]
  );

  const results = searchItems({
    query,
    tag,
    category,
    importance,
    uploadedAfter
  });

  return (
    <>
      <PageHeader
        copy="חיפוש לפי כותרת, תיאור, הערות, טקסט שחולץ, תגיות, קטגוריה, חשיבות ותאריך."
        kicker="Archive Search"
        title="חיפוש בארכיון"
      />

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">מסננים</h3>
          <span className="tag-pill" data-tone="cyan">
            {results.length} תוצאות
          </span>
        </div>
        <div className="panel-body form-grid">
          <div className="toolbar">
            <div className="field" style={{ flex: "1 1 280px" }}>
              <label>חיפוש</label>
              <div className="toolbar" style={{ flexWrap: "nowrap" }}>
                <input
                  className="input"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="מילים, לינק, תגית, תאריך"
                  value={query}
                />
                <button className="button button-secondary icon-button" title="חיפוש" type="button">
                  <Search size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="field" style={{ minWidth: 180 }}>
              <label>תגית</label>
              <select className="select" onChange={(event) => setTag(event.target.value)} value={tag}>
                <option value="">כל התגיות</option>
                {lifeTags.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ minWidth: 180 }}>
              <label>קטגוריה</label>
              <select
                className="select"
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                <option value="">כל הקטגוריות</option>
                {categories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ minWidth: 160 }}>
              <label>חשיבות</label>
              <select
                className="select"
                onChange={(event) =>
                  setImportance(event.target.value as ImportanceLevel | "all")
                }
                value={importance}
              >
                <option value="all">הכל</option>
                <option value="low">נמוכה</option>
                <option value="normal">רגילה</option>
                <option value="high">גבוהה</option>
              </select>
            </div>

            <div className="field" style={{ minWidth: 170 }}>
              <label>מאז</label>
              <input
                className="input"
                onChange={(event) => setUploadedAfter(event.target.value)}
                type="date"
                value={uploadedAfter}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-band">
        <MasonryGrid
          emptyText="לא נמצאו פריטים שמתאימים לחיפוש."
          items={results}
        />
      </section>
    </>
  );
}
