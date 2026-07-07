"use client";

import Link from "next/link";
import { ExternalLink, Heart, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { TagEditor } from "@/components/tag-editor";
import {
  formatHebrewDate,
  getAllItemTags,
  getPreviewLabel,
  importanceLabel
} from "@/lib/memory-utils";
import type { ImportanceLevel, MemoryItem } from "@/lib/types";
import { useMemoryStore } from "@/lib/use-memory-store";

export function ItemDetail({ id }: { id: string }) {
  const { items, boards, updateItem } = useMemoryStore();
  const item = items.find((candidate) => candidate.id === id);
  const [draft, setDraft] = useState<MemoryItem | null>(item ?? null);

  useEffect(() => {
    setDraft(item ?? null);
  }, [item]);

  const itemBoards = useMemo(
    () => boards.filter((board) => draft?.board_ids.includes(board.id)),
    [boards, draft?.board_ids]
  );

  if (!draft) {
    return (
      <>
        <PageHeader kicker="Item" title="הפריט לא נמצא" />
        <div className="empty-state">
          <Link className="button button-primary" href="/search">
            חזרה לארכיון
          </Link>
        </div>
      </>
    );
  }

  function patch(update: Partial<MemoryItem>) {
    setDraft((current) => (current ? { ...current, ...update } : current));
  }

  async function save() {
    if (!draft) {
      return;
    }
    await updateItem(draft.id, draft);
  }

  return (
    <>
      <PageHeader
        actions={
          <button className="button button-primary" onClick={save} type="button">
            <Save size={18} aria-hidden="true" />
            שמירה
          </button>
        }
        copy={`${getPreviewLabel(draft.type)} · ${formatHebrewDate(draft.uploaded_at)} · חשיבות ${importanceLabel(draft.importance_level)}`}
        kicker="Memory Item"
        title={draft.title}
      />

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">פרטים</h3>
            {draft.is_favorite ? <Heart size={18} aria-hidden="true" /> : null}
          </div>
          <div className="panel-body form-grid">
            <div className="preview-frame">
              {draft.image_url ? (
                <img alt="" src={draft.image_url} />
              ) : draft.audio_url ? (
                <audio controls src={draft.audio_url} />
              ) : (
                <div className="empty-state" style={{ border: 0, minHeight: 240 }}>
                  {getPreviewLabel(draft.type)}
                </div>
              )}
            </div>

            {draft.source_url ? (
              <a
                className="button button-secondary"
                href={draft.source_url}
                rel="noreferrer"
                target="_blank"
              >
                <ExternalLink size={17} aria-hidden="true" />
                מקור
              </a>
            ) : null}

            <div className="field">
              <label>כותרת</label>
              <input
                className="input"
                onChange={(event) => patch({ title: event.target.value })}
                value={draft.title}
              />
            </div>

            <div className="field">
              <label>תיאור</label>
              <textarea
                className="textarea"
                onChange={(event) => patch({ description: event.target.value })}
                value={draft.description}
              />
            </div>

            <div className="field">
              <label>הערות אישיות</label>
              <textarea
                className="textarea"
                onChange={(event) => patch({ user_notes: event.target.value })}
                value={draft.user_notes ?? ""}
              />
            </div>

            <div className="field">
              <label>טקסט שחולץ</label>
              <textarea
                className="textarea"
                onChange={(event) => patch({ extracted_text: event.target.value })}
                value={draft.extracted_text ?? ""}
              />
            </div>

            <div className="field">
              <label>סיכום AI</label>
              <textarea
                className="textarea"
                onChange={(event) => patch({ ai_summary: event.target.value })}
                value={draft.ai_summary ?? ""}
              />
            </div>
          </div>
        </div>

        <aside className="form-grid">
          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">תגיות</h3>
              <span className="tag-pill" data-tone="cyan">
                {getAllItemTags(draft).length}
              </span>
            </div>
            <div className="panel-body form-grid">
              <div className="tag-row">
                {draft.suggested_tags.map((tag) => (
                  <span className="tag-pill" data-tone="cyan" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <TagEditor
                onChange={(manual_tags) => patch({ manual_tags })}
                suggested={draft.suggested_tags}
                value={draft.manual_tags}
              />
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">מצב</h3>
            </div>
            <div className="panel-body form-grid">
              <div className="field">
                <label>קטגוריה</label>
                <input
                  className="input"
                  onChange={(event) => patch({ category: event.target.value })}
                  value={draft.category ?? ""}
                />
              </div>

              <div className="field">
                <label>חשיבות</label>
                <select
                  className="select"
                  onChange={(event) =>
                    patch({ importance_level: event.target.value as ImportanceLevel })
                  }
                  value={draft.importance_level}
                >
                  <option value="low">נמוכה</option>
                  <option value="normal">רגילה</option>
                  <option value="high">גבוהה</option>
                </select>
              </div>

              <label className="tag-pill" style={{ justifyContent: "space-between" }}>
                לקרוא בקרוב
                <input
                  checked={draft.read_soon}
                  onChange={(event) => patch({ read_soon: event.target.checked })}
                  type="checkbox"
                />
              </label>

              <label className="tag-pill" style={{ justifyContent: "space-between" }}>
                מועדף
                <input
                  checked={draft.is_favorite}
                  onChange={(event) => patch({ is_favorite: event.target.checked })}
                  type="checkbox"
                />
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h3 className="panel-title">לוחות</h3>
            </div>
            <div className="panel-body tag-row">
              {itemBoards.length ? (
                itemBoards.map((board) => (
                  <Link
                    className="tag-pill"
                    data-tone="jade"
                    href={`/boards/${board.id}`}
                    key={board.id}
                  >
                    {board.name}
                  </Link>
                ))
              ) : (
                <span className="memory-card-copy">ללא לוח</span>
              )}
            </div>
          </section>
        </aside>
      </section>
    </>
  );
}
