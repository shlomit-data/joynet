"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { lifeTags } from "@/lib/mock-data";

export function TagEditor({
  value,
  onChange,
  suggested = []
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  suggested?: string[];
}) {
  const [draft, setDraft] = useState("");
  const combined = Array.from(new Set([...suggested, ...lifeTags])).slice(0, 36);

  function addTag(tag: string) {
    const clean = tag.trim();
    if (!clean || value.includes(clean)) {
      return;
    }
    onChange([...value, clean]);
  }

  function removeTag(tag: string) {
    onChange(value.filter((current) => current !== tag));
  }

  return (
    <div className="form-grid">
      <div className="tag-row">
        {value.map((tag) => (
          <button
            className="tag-pill"
            key={tag}
            onClick={() => removeTag(tag)}
            type="button"
          >
            {tag}
            <X size={13} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          className="input"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag(draft);
              setDraft("");
            }
          }}
          placeholder="תגית ידנית"
          style={{ maxWidth: 240 }}
          value={draft}
        />
        <button
          className="button button-secondary icon-button"
          onClick={() => {
            addTag(draft);
            setDraft("");
          }}
          title="הוספת תגית"
          type="button"
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="tag-row">
        {combined.map((tag, index) => (
          <button
            className="tag-pill"
            data-tone={index % 5 === 0 ? "cyan" : index % 7 === 0 ? "jade" : undefined}
            disabled={value.includes(tag)}
            key={tag}
            onClick={() => addTag(tag)}
            style={{ opacity: value.includes(tag) ? 0.45 : 1 }}
            type="button"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
