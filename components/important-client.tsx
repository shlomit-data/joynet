"use client";

import { MasonryGrid } from "@/components/masonry-grid";
import { PageHeader } from "@/components/page-header";
import { useMemoryStore } from "@/lib/use-memory-store";

export function ImportantClient() {
  const { items } = useMemoryStore();
  const important = items.filter((item) => item.importance_level === "high");
  const readSoon = items.filter((item) => item.read_soon);
  const withoutTags = items.filter(
    (item) => item.suggested_tags.length + item.manual_tags.length === 0
  );
  const recent = items.slice(0, 6);

  return (
    <>
      <PageHeader
        copy="פריטים חשובים, לקריאה קרובה, בלי תגיות והעלאות אחרונות."
        kicker="Read Soon"
        title="חשוב / לקרוא בקרוב"
      />

      <section className="form-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">חשובים</h3>
            <span className="tag-pill">{important.length}</span>
          </div>
          <div className="panel-body">
            <MasonryGrid emptyText="אין פריטים חשובים." items={important} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">לקרוא בקרוב</h3>
            <span className="tag-pill" data-tone="cyan">
              {readSoon.length}
            </span>
          </div>
          <div className="panel-body">
            <MasonryGrid emptyText="אין פריטים לקריאה קרובה." items={readSoon} />
          </div>
        </div>

        <div className="content-grid">
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">בלי תגיות</h3>
              <span className="tag-pill" data-tone="jade">
                {withoutTags.length}
              </span>
            </div>
            <div className="panel-body">
              <MasonryGrid emptyText="אין פריטים בלי תגיות." items={withoutTags} />
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">אחרונים</h3>
            </div>
            <div className="panel-body">
              <MasonryGrid items={recent} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
