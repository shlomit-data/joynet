"use client";

import { useRouter } from "next/navigation";
import {
  FileAudio,
  FileImage,
  FileText,
  Link as LinkIcon,
  Save,
  Sparkles,
  Upload
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { extractTextFromImage, suggestTagsForItem } from "@/lib/ai";
import { extractLinks, titleFromUrl } from "@/lib/link-utils";
import { lifeTags } from "@/lib/mock-data";
import type { ImportanceLevel, ItemType } from "@/lib/types";
import { useMemoryStore } from "@/lib/use-memory-store";
import { TagEditor } from "@/components/tag-editor";
import { VoiceRecorder } from "@/components/voice-recorder";

const typeOptions: Array<{ value: ItemType; label: string; icon: typeof FileText }> = [
  { value: "screenshot", label: "צילום מסך", icon: Upload },
  { value: "image", label: "תמונה", icon: FileImage },
  { value: "link", label: "לינק", icon: LinkIcon },
  { value: "note", label: "פתק", icon: FileText },
  { value: "audio", label: "קול", icon: FileAudio }
];

type PendingImage = {
  id: string;
  name: string;
  url: string;
  extractedText: string;
  suggestedTags: string[];
};

export function AddMemoryForm() {
  const router = useRouter();
  const { addItem, boards } = useMemoryStore();
  const [type, setType] = useState<ItemType>("screenshot");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [audioUrl, setAudioUrl] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [notes, setNotes] = useState("");
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [manualTags, setManualTags] = useState<string[]>([]);
  const [category, setCategory] = useState("השראה");
  const [importance, setImportance] = useState<ImportanceLevel>("normal");
  const [readSoon, setReadSoon] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [boardIds, setBoardIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const categoryOptions = useMemo(
    () => Array.from(new Set(["השראה", "בית", "עבודה", "חופשה", "AI", ...lifeTags])),
    []
  );
  const parsedLinks = useMemo(() => extractLinks(sourceUrl), [sourceUrl]);
  const bulkCount =
    type === "screenshot" || type === "image"
      ? Math.max(1, pendingImages.length)
      : type === "link"
        ? Math.max(1, parsedLinks.length)
        : 1;

  async function handleImageUpload(files?: FileList | null) {
    const selectedFiles = Array.from(files ?? []);
    if (!selectedFiles.length) {
      return;
    }

    setBusy(true);
    const nextType = type === "screenshot" ? "screenshot" : "image";
    const preparedImages = await Promise.all(
      selectedFiles.map(async (file) => {
        const dataUrl = await fileToDataUrl(file);
        const text = await extractTextFromImage(file);
        const nextSuggestions = suggestTagsForItem({
          title: title || file.name,
          description,
          extractedText: text,
          notes,
          type: nextType
        });

        return {
          id: createLocalId("image"),
          name: file.name,
          url: dataUrl,
          extractedText: text,
          suggestedTags: nextSuggestions
        };
      })
    );
    const combinedText = preparedImages
      .map((image) => image.extractedText)
      .filter(Boolean)
      .join("\n\n");
    const combinedTags = Array.from(
      new Set(preparedImages.flatMap((image) => image.suggestedTags))
    ).slice(0, 8);

    setPendingImages(preparedImages);
    setImageUrl(preparedImages[0]?.url ?? "");
    setExtractedText(combinedText);
    setSuggestedTags(combinedTags);
    setBusy(false);
  }

  function refreshSuggestions() {
    const tags = suggestTagsForItem({
      title,
      description,
      extractedText,
      notes,
      sourceUrl,
      type
    });
    setSuggestedTags(tags);
  }

  function toggleBoard(id: string) {
    setBoardIds((current) =>
      current.includes(id)
        ? current.filter((boardId) => boardId !== id)
        : [...current, id]
    );
  }

  function selectType(nextType: ItemType) {
    setType(nextType);

    if (nextType !== "screenshot" && nextType !== "image") {
      setPendingImages([]);
      setImageUrl("");
    }

    if (nextType !== "link") {
      setSourceUrl("");
    }

    if (nextType !== "audio") {
      setAudioUrl("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const isVisualType = type === "screenshot" || type === "image";

    try {
      if (isVisualType && pendingImages.length) {
        const savedItems = await Promise.all(
          pendingImages.map((image, index) => {
            const finalSuggested =
              image.suggestedTags.length > 0
                ? image.suggestedTags
                : suggestTagsForItem({
                    title: title || image.name,
                    description,
                    extractedText: image.extractedText,
                    notes,
                    type
                  });

            return addItem({
              title: bulkTitle(title, image.name, pendingImages.length, index),
              description,
              type,
              image_url: image.url,
              extracted_text: image.extractedText,
              user_notes: notes,
              suggested_tags: finalSuggested,
              manual_tags: manualTags,
              category,
              importance_level: importance,
              read_soon: readSoon,
              is_favorite: favorite,
              board_ids: boardIds
            });
          })
        );

        router.push(
          savedItems.length === 1
            ? `/items/${savedItems[0].id}`
            : `/search?tag=${encodeURIComponent("השראה")}`
        );
        return;
      }

      if (type === "link" && parsedLinks.length) {
        const savedItems = await Promise.all(
          parsedLinks.map((url) => {
            const finalSuggested = suggestTagsForItem({
              title: title || url,
              description,
              notes,
              sourceUrl: url,
              type: "link"
            });

            return addItem({
              title: title.trim() ? `${title.trim()} - ${titleFromUrl(url)}` : titleFromUrl(url),
              description: description || url,
              type: "link",
              source_url: url,
              user_notes: notes,
              suggested_tags: finalSuggested,
              manual_tags: manualTags,
              category: category || finalSuggested[0] || "השראה",
              importance_level: importance,
              read_soon: readSoon || finalSuggested.includes("לקרוא בהקדם"),
              is_favorite: favorite,
              board_ids: boardIds
            });
          })
        );

        router.push(
          savedItems.length === 1
            ? `/items/${savedItems[0].id}`
            : `/search?tag=${encodeURIComponent("השראה")}`
        );
        return;
      }

      const finalSuggested =
        suggestedTags.length > 0
          ? suggestedTags
          : suggestTagsForItem({
              title,
              description,
              extractedText,
              notes,
              sourceUrl,
              type
            });

      const saved = await addItem({
        title,
        description,
        type,
        source_url: sourceUrl,
        image_url: imageUrl,
        audio_url: audioUrl,
        extracted_text: extractedText,
        user_notes: notes,
        suggested_tags: finalSuggested,
        manual_tags: manualTags,
        category,
        importance_level: importance,
        read_soon: readSoon,
        is_favorite: favorite,
        board_ids: boardIds
      });

      router.push(`/items/${saved.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="content-grid" onSubmit={submit}>
      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">זיכרון חדש</h3>
          <button className="button button-primary" disabled={busy} type="submit">
            <Save size={18} aria-hidden="true" />
            {bulkCount > 1 ? `שמירת ${bulkCount} פריטים` : "שמירה"}
          </button>
        </div>

        <div className="panel-body form-grid">
          <div className="field">
            <label>סוג</label>
            <div className="segmented">
              {typeOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    className="segment"
                    data-active={type === option.value}
                    key={option.value}
                    onClick={() => selectType(option.value)}
                    type="button"
                  >
                    <Icon size={16} aria-hidden="true" /> {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {(type === "screenshot" || type === "image") && (
            <div className="field">
              <label>קבצי תמונה</label>
              <input
                className="input"
                accept="image/*"
                multiple
                onChange={(event) => handleImageUpload(event.target.files)}
                type="file"
              />
              {pendingImages.length > 1 ? (
                <span className="memory-card-copy">
                  נבחרו {pendingImages.length} תמונות. כל תמונה תישמר כפריט נפרד.
                </span>
              ) : null}
            </div>
          )}

          {type === "link" && (
            <div className="field">
              <label>כתובות מקור</label>
              <textarea
                className="textarea"
                onBlur={refreshSuggestions}
                onChange={(event) => setSourceUrl(event.target.value)}
                placeholder="https://example.com&#10;https://another-link.com"
                value={sourceUrl}
              />
              {parsedLinks.length > 1 ? (
                <span className="memory-card-copy">
                  זוהו {parsedLinks.length} לינקים. כל לינק יישמר כפריט נפרד.
                </span>
              ) : null}
            </div>
          )}

          {type === "audio" && (
            <div className="field">
              <label>הקלטה</label>
              <VoiceRecorder
                onAudioReady={({ audioUrl: nextAudioUrl, transcript }) => {
                  setAudioUrl(nextAudioUrl);
                  setExtractedText(transcript);
                  setSuggestedTags(
                    suggestTagsForItem({
                      title,
                      description,
                      extractedText: transcript,
                      notes,
                      type: "audio"
                    })
                  );
                }}
              />
            </div>
          )}

            <div className="field">
              <label>כותרת</label>
              <input
              className="input"
              onBlur={refreshSuggestions}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={
                  bulkCount > 1 ? "כותרת בסיס משותפת, לא חובה" : "שם קצר לזיכרון"
                }
                required={bulkCount === 1 && type !== "link"}
                value={title}
              />
          </div>

          <div className="field">
            <label>תיאור</label>
            <textarea
              className="textarea"
              onBlur={refreshSuggestions}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="מה חשוב לזכור?"
              value={description}
            />
          </div>

          <div className="field">
            <label>טקסט שחולץ</label>
            <textarea
              className="textarea"
              onChange={(event) => setExtractedText(event.target.value)}
              placeholder="OCR / תמלול עתידי"
              value={extractedText}
            />
          </div>

          <div className="field">
            <label>הערות אישיות</label>
            <textarea
              className="textarea"
              onBlur={refreshSuggestions}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="מחשבה, הקשר, פעולה"
              value={notes}
            />
          </div>
        </div>
      </section>

      <aside className="form-grid">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">תצוגה</h3>
          </div>
          <div className="panel-body">
            <div className="preview-frame">
              {pendingImages.length > 1 ? (
                <div className="bulk-preview-grid">
                  {pendingImages.map((image) => (
                    <div className="bulk-preview-card" key={image.id}>
                      <img alt="" src={image.url} />
                      <span>{stripFileExtension(image.name)}</span>
                    </div>
                  ))}
                </div>
              ) : type === "link" && parsedLinks.length > 1 ? (
                <div className="bulk-link-list">
                  {parsedLinks.map((url) => (
                    <span className="tag-pill" data-tone="cyan" key={url}>
                      {titleFromUrl(url)}
                    </span>
                  ))}
                </div>
              ) : imageUrl ? (
                <img alt="" src={imageUrl} />
              ) : audioUrl ? (
                <audio controls src={audioUrl} />
              ) : (
                <div className="empty-state" style={{ border: 0, minHeight: 240 }}>
                  {typeOptions.find((option) => option.value === type)?.label}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">תגיות</h3>
            <button className="button button-secondary" onClick={refreshSuggestions} type="button">
              <Sparkles size={17} aria-hidden="true" />
              הצעה
            </button>
          </div>
          <div className="panel-body form-grid">
            {suggestedTags.length ? (
              <div className="tag-row">
                {suggestedTags.map((tag) => (
                  <span className="tag-pill" data-tone="cyan" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <TagEditor
              onChange={setManualTags}
              suggested={suggestedTags}
              value={manualTags}
            />
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">ארכיון</h3>
          </div>
          <div className="panel-body form-grid">
            <div className="field">
              <label>קטגוריה</label>
              <select
                className="select"
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>חשיבות</label>
              <select
                className="select"
                onChange={(event) =>
                  setImportance(event.target.value as ImportanceLevel)
                }
                value={importance}
              >
                <option value="low">נמוכה</option>
                <option value="normal">רגילה</option>
                <option value="high">גבוהה</option>
              </select>
            </div>

            <label className="tag-pill" style={{ justifyContent: "space-between" }}>
              לקרוא בקרוב
              <input
                checked={readSoon}
                onChange={(event) => setReadSoon(event.target.checked)}
                type="checkbox"
              />
            </label>

            <label className="tag-pill" style={{ justifyContent: "space-between" }}>
              מועדף
              <input
                checked={favorite}
                onChange={(event) => setFavorite(event.target.checked)}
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
            {boards.map((board) => (
              <button
                className="tag-pill"
                data-tone={boardIds.includes(board.id) ? "jade" : undefined}
                key={board.id}
                onClick={() => toggleBoard(board.id)}
                type="button"
              >
                {board.name}
              </button>
            ))}
          </div>
        </section>
      </aside>
    </form>
  );
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function bulkTitle(baseTitle: string, fileName: string, total: number, index: number) {
  const cleanBase = baseTitle.trim();
  const cleanName = stripFileExtension(fileName);

  if (!cleanBase) {
    return cleanName || "תמונה חדשה";
  }

  return total > 1 ? `${cleanBase} ${index + 1}` : cleanBase;
}

function stripFileExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/g, "");
}

function createLocalId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
