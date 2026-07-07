"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileAudio,
  FileImage,
  FileText,
  Link as LinkIcon,
  Search,
  Sparkles,
  Upload
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { MasonryGrid } from "@/components/masonry-grid";
import { PageHeader } from "@/components/page-header";
import { suggestTagsForItem } from "@/lib/ai";
import { lifeTags } from "@/lib/mock-data";
import { extractLinks, titleFromUrl } from "@/lib/link-utils";
import { formatHebrewDate } from "@/lib/memory-utils";
import { useMemoryStore } from "@/lib/use-memory-store";

export function DashboardClient() {
  const router = useRouter();
  const { items, addItem } = useMemoryStore();
  const [query, setQuery] = useState("");
  const [link, setLink] = useState("");

  const recent = items.slice(0, 8);
  const important = items
    .filter((item) => item.importance_level === "high" || item.read_soon)
    .slice(0, 5);
  const withoutTags = items.filter(
    (item) => item.suggested_tags.length + item.manual_tags.length === 0
  );
  const metrics = useMemo(
    () => [
      { label: "פריטים", value: items.length },
      { label: "חשובים", value: important.length },
      { label: "בלי תגיות", value: withoutTags.length },
      { label: "היום", value: uploadedToday(items) }
    ],
    [important.length, items, withoutTags.length]
  );

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  async function saveLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const links = extractLinks(link);
    if (!links.length) {
      return;
    }

    const savedItems = await Promise.all(
      links.map((url) => {
        const suggested = suggestTagsForItem({
          title: url,
          sourceUrl: url,
          type: "link"
        });

        return addItem({
          title: titleFromUrl(url),
          description: url,
          type: "link",
          source_url: url,
          suggested_tags: suggested,
          manual_tags: [],
          category: suggested[0] ?? "השראה",
          importance_level: "normal",
          read_soon: suggested.includes("לקרוא בהקדם")
        });
      })
    );

    setLink("");
    router.push(
      savedItems.length === 1
        ? `/items/${savedItems[0].id}`
        : `/search?tag=${encodeURIComponent("השראה")}`
    );
  }

  return (
    <>
      <PageHeader
        actions={
          <Link className="button button-primary" href="/add">
            <Upload size={18} aria-hidden="true" />
            הוספה
          </Link>
        }
        copy="מקום אחד לשמור בו תמונות, לינקים, קול, רעיונות וזכרונות אישיים."
        kicker="JoyNet"
        title="המוח הפרטי של שלומית"
      />

      <section className="quick-add-band joynet-muse">
        <div className="quick-add-inner">
          <div className="form-grid">
            <span className="muse-eyebrow">Private AI Memory</span>
            <h3 className="quick-title">להכניס מהר, למצוא אחר כך.</h3>
            <p className="quick-copy">
              צילום, לינק, מחשבה או קול נכנסים לארכיון אחד עם תגיות, חשיבות וחיפוש ויזואלי.
            </p>
            <form className="quick-form" onSubmit={search}>
              <input
                className="input"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="חיפוש בכל הזיכרונות"
                style={{ maxWidth: 460 }}
                value={query}
              />
              <button className="button button-secondary icon-button" title="חיפוש" type="submit">
                <Search size={18} aria-hidden="true" />
              </button>
            </form>
            <form className="quick-form" onSubmit={saveLink}>
              <input
                className="input"
                onChange={(event) => setLink(event.target.value)}
                placeholder="הדבקת לינק או כמה לינקים"
                style={{ maxWidth: 460 }}
                type="text"
                value={link}
              />
              <button className="button button-primary" type="submit">
                <LinkIcon size={18} aria-hidden="true" />
                שמירה
              </button>
            </form>
          </div>

          <div className="muse-panel">
            <img
              alt=""
              className="muse-image"
              src="/inspiration/muse-dream.png"
            />
            <div className="muse-caption">
              <span>JoyNet</span>
              <strong>Visual Brain</strong>
            </div>
            <div className="quick-actions">
              <Link className="button button-primary" href="/add">
                <FileImage size={18} aria-hidden="true" />
                צילום מסך
              </Link>
              <Link className="button button-secondary" href="/add">
                <LinkIcon size={18} aria-hidden="true" />
                לינק
              </Link>
              <Link className="button button-secondary" href="/add">
                <FileText size={18} aria-hidden="true" />
                פתק
              </Link>
              <Link className="button button-secondary" href="/add">
                <FileAudio size={18} aria-hidden="true" />
                קול
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-band metric-grid" aria-label="מדדים">
        {metrics.map((metric) => (
          <div className="metric" key={metric.label}>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-label">{metric.label}</div>
          </div>
        ))}
      </section>

      <section className="section-band content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">אחרונים</h3>
            <Link className="button button-ghost" href="/search">
              ארכיון
            </Link>
          </div>
          <div className="panel-body">
            <MasonryGrid items={recent} />
          </div>
        </div>

        <div className="form-grid">
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">חשוב / לקרוא</h3>
              <Link className="button button-ghost" href="/important">
                הכל
              </Link>
            </div>
            <div className="panel-body list-stack">
              {important.map((item) => (
                <Link className="list-row" href={`/items/${item.id}`} key={item.id}>
                  <div>
                    <h4 className="memory-card-title">{item.title}</h4>
                    <p className="memory-card-copy">{formatHebrewDate(item.uploaded_at)}</p>
                  </div>
                  <span className="importance-dot" data-level={item.importance_level} />
                </Link>
              ))}
              {!important.length ? <div className="empty-state">אין פריטים חשובים.</div> : null}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">תגיות מוצעות</h3>
              <Sparkles size={18} aria-hidden="true" />
            </div>
            <div className="panel-body tag-row">
              {lifeTags.slice(0, 18).map((tag, index) => (
                <Link
                  className="tag-pill"
                  data-tone={index % 4 === 0 ? "cyan" : index % 6 === 0 ? "jade" : undefined}
                  href={`/search?tag=${encodeURIComponent(tag)}`}
                  key={tag}
                >
                  {tag}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>
    </>
  );
}

function uploadedToday(items: { uploaded_at: string }[]) {
  const today = new Date().toDateString();
  return items.filter((item) => new Date(item.uploaded_at).toDateString() === today).length;
}
